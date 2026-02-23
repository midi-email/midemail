package orchestrator

import (
	"context"
	"errors"
	"fmt"
	"log"
	"sync"
	"time"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/jobs"
	"github.com/pc/midemail/internal/observability"
	"github.com/pc/midemail/internal/queue/redisstreams"
	"github.com/pc/midemail/internal/store"
)

type Worker struct {
	name    string
	stream  string
	group   string
	queue   *redisstreams.Queue
	handler jobs.Handler
	cfg     config.Config
	logger  *log.Logger
	metrics *observability.Metrics
	store   *store.Store
}

func NewWorker(name, stream, group string, queue *redisstreams.Queue, handler jobs.Handler, cfg config.Config, logger *log.Logger, metrics *observability.Metrics, st *store.Store) *Worker {
	return &Worker{
		name:    name,
		stream:  stream,
		group:   group,
		queue:   queue,
		handler: handler,
		cfg:     cfg,
		logger:  logger,
		metrics: metrics,
		store:   st,
	}
}

func (w *Worker) Run(ctx context.Context) error {
	if err := w.queue.EnsureGroup(ctx, w.stream, w.group); err != nil {
		return fmt.Errorf("ensure group: %w", err)
	}

	sem := make(chan struct{}, w.cfg.Worker.Concurrency)
	wg := sync.WaitGroup{}

	reclaimTicker := time.NewTicker(w.cfg.Worker.ReclaimInterval)
	defer reclaimTicker.Stop()
	claimCursor := "0-0"

	for {
		select {
		case <-ctx.Done():
			wg.Wait()
			return nil
		case <-reclaimTicker.C:
			msgs, next, err := w.queue.ClaimStale(
				ctx, w.stream, w.group, w.cfg.Worker.ConsumerName,
				w.cfg.Worker.ClaimIdleAfter, w.cfg.Worker.ClaimBatchSize, claimCursor,
			)
			if err == nil {
				claimCursor = next
				for _, msg := range msgs {
					w.metrics.Reclaimed.Add(1)
					w.dispatch(ctx, msg, sem, &wg)
				}
			}
		default:
			msgs, err := w.queue.Consume(
				ctx, w.stream, w.group, w.cfg.Worker.ConsumerName,
				w.cfg.Worker.BatchSize, w.cfg.Worker.PollBlockTimeout,
			)
			if err != nil {
				if errors.Is(err, context.Canceled) {
					wg.Wait()
					return nil
				}
				w.logger.Printf("consume error stream=%s err=%v", w.stream, err)
				time.Sleep(time.Second)
				continue
			}
			for _, msg := range msgs {
				w.metrics.Consumed.Add(1)
				w.dispatch(ctx, msg, sem, &wg)
			}
		}
	}
}

func (w *Worker) dispatch(ctx context.Context, msg redisstreams.Message, sem chan struct{}, wg *sync.WaitGroup) {
	sem <- struct{}{}
	wg.Add(1)
	go func() {
		defer func() {
			<-sem
			wg.Done()
		}()
		w.handleOne(ctx, msg)
	}()
}

func (w *Worker) handleOne(ctx context.Context, msg redisstreams.Message) {
	err := w.handler.Handle(ctx, msg.Job)
	if err == nil {
		_ = w.queue.Ack(ctx, msg.Stream, w.group, msg.ID)
		w.metrics.Acked.Add(1)
		_ = w.store.InsertJobEvent(ctx, msg.Job.JobID, msg.Job.TenantID, msg.Stream, "acked", "", map[string]any{
			"worker": w.name,
		})
		return
	}

	w.metrics.Failed.Add(1)
	msg.Job.Attempt++
	if msg.Job.Attempt >= msg.Job.MaxAttempts {
		_, _ = w.queue.MoveToDLQ(ctx, w.cfg.Streams.DLQStream, msg.Job, err.Error())
		_ = w.queue.Ack(ctx, msg.Stream, w.group, msg.ID)
		w.metrics.DLQd.Add(1)
		_ = w.store.InsertJobEvent(ctx, msg.Job.JobID, msg.Job.TenantID, msg.Stream, "dead_letter", err.Error(), map[string]any{
			"attempt": msg.Job.Attempt,
		})
		return
	}

	delay := jobs.NextRetryDelay(msg.Job.Attempt, w.cfg.Worker.BaseRetryDelay, w.cfg.Worker.MaxRetryDelay)
	msg.Job.StreamOrigin = msg.Stream
	msg.Job.ScheduledAt = time.Now().UTC().Add(delay)
	_, _ = w.queue.PublishRetry(ctx, w.cfg.Streams.RetryStream, msg.Job, msg.Job.ScheduledAt)
	_ = w.queue.Ack(ctx, msg.Stream, w.group, msg.ID)
	w.metrics.Retried.Add(1)
	_ = w.store.InsertJobEvent(ctx, msg.Job.JobID, msg.Job.TenantID, msg.Stream, "retry_scheduled", err.Error(), map[string]any{
		"attempt":   msg.Job.Attempt,
		"retry_at":  msg.Job.ScheduledAt,
		"delay_sec": delay.Seconds(),
	})
}
