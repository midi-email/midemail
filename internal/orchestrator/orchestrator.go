package orchestrator

import (
	"context"
	"encoding/json"
	"log"
	"time"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/jobs"
	"github.com/pc/midemail/internal/observability"
	"github.com/pc/midemail/internal/queue/redisstreams"
	"github.com/pc/midemail/internal/store"
)

type Service struct {
	cfg     config.Config
	queue   *redisstreams.Queue
	store   *store.Store
	logger  *log.Logger
	metrics *observability.Metrics
}

func NewService(cfg config.Config, queue *redisstreams.Queue, st *store.Store, logger *log.Logger, metrics *observability.Metrics) *Service {
	return &Service{
		cfg:     cfg,
		queue:   queue,
		store:   st,
		logger:  logger,
		metrics: metrics,
	}
}

func (s *Service) Run(ctx context.Context) error {
	if err := s.queue.EnsureGroup(ctx, s.cfg.Streams.RetryStream, s.cfg.Streams.OrchGroup); err != nil {
		return err
	}

	heartbeatTicker := time.NewTicker(s.cfg.Orchestrator.HeartbeatInterval)
	leaderTicker := time.NewTicker(s.cfg.Orchestrator.LeaderCheckEvery)
	outboxTicker := time.NewTicker(s.cfg.Orchestrator.OutboxPollEvery)
	retryTicker := time.NewTicker(750 * time.Millisecond)
	defer heartbeatTicker.Stop()
	defer leaderTicker.Stop()
	defer outboxTicker.Stop()
	defer retryTicker.Stop()

	leader := false
	for {
		select {
		case <-ctx.Done():
			if leader {
				_ = s.store.UnlockLeader(context.Background())
			}
			return nil
		case <-heartbeatTicker.C:
			if err := s.store.UpsertNodeHeartbeat(ctx, s.cfg.NodeName, "orchestrator"); err != nil {
				s.logger.Printf("heartbeat error: %v", err)
			}
		case <-leaderTicker.C:
			ok, err := s.store.TryLeaderLock(ctx)
			if err != nil {
				s.logger.Printf("leader lock error: %v", err)
				continue
			}
			leader = ok
		case <-outboxTicker.C:
			// Leader-only singleton task.
			if leader {
				s.dispatchOutbox(ctx)
			}
		case <-retryTicker.C:
			// Active-active retry dispatcher across nodes.
			s.dispatchRetry(ctx)
		}
	}
}

func (s *Service) dispatchOutbox(ctx context.Context) {
	events, err := s.store.FetchPendingOutbox(ctx, s.cfg.Orchestrator.OutboxBatchSize)
	if err != nil {
		s.logger.Printf("fetch outbox error: %v", err)
		return
	}
	for _, event := range events {
		var env jobs.Envelope
		if err := json.Unmarshal(event.Payload, &env); err != nil {
			_ = s.store.MarkOutboxFailed(ctx, event.ID, err.Error(), 5*time.Second)
			continue
		}
		if _, err := s.queue.Publish(ctx, event.StreamName, env); err != nil {
			_ = s.store.MarkOutboxFailed(ctx, event.ID, err.Error(), 5*time.Second)
			continue
		}
		s.metrics.Published.Add(1)
		if err := s.store.MarkOutboxPublished(ctx, event.ID); err != nil {
			s.logger.Printf("mark outbox published error: %v", err)
		}
	}
}

func (s *Service) dispatchRetry(ctx context.Context) {
	msgs, err := s.queue.Consume(ctx, s.cfg.Streams.RetryStream, s.cfg.Streams.OrchGroup, s.cfg.NodeName, 50, 100*time.Millisecond)
	if err != nil {
		return
	}
	now := time.Now().UTC()
	for _, msg := range msgs {
		if now.Before(msg.Job.ScheduledAt) {
			continue
		}

		target := msg.Job.StreamOrigin
		if target == "" {
			if msg.Job.JobType == "send" || msg.Job.JobType == "webhook" {
				target = s.cfg.Streams.SendStream
			} else if msg.Job.JobType == "imap" {
				target = s.cfg.Streams.IMAPStream
			} else {
				target = s.cfg.Streams.ReceiveStream
			}
		}

		if _, err := s.queue.Publish(ctx, target, msg.Job); err != nil {
			s.logger.Printf("retry publish error target=%s err=%v", target, err)
			continue
		}
		_ = s.queue.Ack(ctx, s.cfg.Streams.RetryStream, s.cfg.Streams.OrchGroup, msg.ID)
	}
}
