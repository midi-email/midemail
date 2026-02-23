package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/jobs"
	"github.com/pc/midemail/internal/observability"
	"github.com/pc/midemail/internal/orchestrator"
	"github.com/pc/midemail/internal/queue/redisstreams"
	"github.com/pc/midemail/internal/store"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("load config: %v", err)
	}

	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	dbCtx, dbCancel := context.WithTimeout(ctx, 15*time.Second)
	defer dbCancel()
	db, err := pgxpool.New(dbCtx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("connect db: %v", err)
	}
	defer db.Close()

	queue := redisstreams.New(cfg.Redis)
	defer queue.Close()
	if err := queue.Ping(ctx); err != nil {
		log.Fatalf("connect redis: %v", err)
	}

	st := store.New(db)
	metrics := &observability.Metrics{}
	senderCfg := cfg
	senderCfg.Worker.ConsumerName = fmt.Sprintf("%s-sender", cfg.Worker.ConsumerName)
	receiverCfg := cfg
	receiverCfg.Worker.ConsumerName = fmt.Sprintf("%s-receiver", cfg.Worker.ConsumerName)
	imapCfg := cfg
	imapCfg.Worker.ConsumerName = fmt.Sprintf("%s-imap", cfg.Worker.ConsumerName)

	senderWorker := orchestrator.NewWorker(
		"mail-worker-sender",
		cfg.Streams.SendStream,
		cfg.Streams.SenderGroup,
		queue,
		jobs.SenderHandler(),
		senderCfg,
		observability.NewLogger("[mail-worker:sender]"),
		metrics,
		st,
	)
	receiverWorker := orchestrator.NewWorker(
		"mail-worker-receiver",
		cfg.Streams.ReceiveStream,
		cfg.Streams.ReceiverGroup,
		queue,
		jobs.ReceiverHandler(),
		receiverCfg,
		observability.NewLogger("[mail-worker:receiver]"),
		metrics,
		st,
	)
	imapWorker := orchestrator.NewWorker(
		"mail-worker-imap",
		cfg.Streams.IMAPStream,
		cfg.Streams.IMAPGroup,
		queue,
		jobs.IMAPHandler(),
		imapCfg,
		observability.NewLogger("[mail-worker:imap]"),
		metrics,
		st,
	)

	errCh := make(chan error, 3)
	go func() { errCh <- senderWorker.Run(ctx) }()
	go func() { errCh <- receiverWorker.Run(ctx) }()
	go func() { errCh <- imapWorker.Run(ctx) }()

	select {
	case <-ctx.Done():
		return
	case err := <-errCh:
		if err != nil {
			log.Fatalf("mail worker stopped: %v", err)
		}
	}
}
