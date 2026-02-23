package main

import (
	"context"
	"crypto/tls"
	"log"
	"os"
	"os/signal"
	"syscall"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/observability"
	"github.com/pc/midemail/internal/queue/redisstreams"
	"github.com/pc/midemail/internal/smtpserver"
	"github.com/pc/midemail/internal/store"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("load config: %v", err)
	}
	ctx, stop := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer stop()

	dbCtx, cancel := context.WithTimeout(ctx, 15*time.Second)
	defer cancel()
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

	logger := observability.NewLogger("[smtp-submission]")
	handler := smtpserver.NewSubmissionHandler(queue, cfg, store.New(db), logger)
	server := smtpserver.New(smtpserver.Config{
		Addr:              cfg.SMTP.SubmissionAddr,
		Hostname:          cfg.SMTP.Hostname,
		MaxMessageBytes:   cfg.SMTP.MaxMessageBytes,
		RequireAuth:       true,
		AllowInsecureAuth: cfg.SMTP.AllowInsecureAuth,
		TLSConfig:         loadTLSConfig(cfg),
	}, handler, logger)

	if err := server.ListenAndServe(ctx); err != nil {
		log.Fatalf("smtp submission failed: %v", err)
	}
}

func loadTLSConfig(cfg config.Config) *tls.Config {
	if cfg.SMTP.TLSCertFile == "" || cfg.SMTP.TLSKeyFile == "" {
		return nil
	}
	cert, err := tls.LoadX509KeyPair(cfg.SMTP.TLSCertFile, cfg.SMTP.TLSKeyFile)
	if err != nil {
		return nil
	}
	return &tls.Config{
		MinVersion:   tls.VersionTLS12,
		Certificates: []tls.Certificate{cert},
	}
}
