package main

import (
	"context"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/pc/midemail/internal/config"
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

	logger := observability.NewLogger("[orchestrator]")
	metrics := &observability.Metrics{}
	svc := orchestrator.NewService(cfg, queue, store.New(db), logger, metrics)
	if err := svc.Run(ctx); err != nil {
		log.Fatalf("run orchestrator: %v", err)
	}
}
