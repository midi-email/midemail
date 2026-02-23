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
	"github.com/pc/midemail/internal/imapserver"
	"github.com/pc/midemail/internal/observability"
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

	logger := observability.NewLogger("[imap]")
	backend := imapserver.NewBackend(store.New(db))
	srv := imapserver.New(cfg.IMAP.Addr, cfg.IMAP.AllowInsecure, backend, logger)

	if tlsCfg := loadTLSConfig(cfg); tlsCfg != nil {
		srv.TLSConfig = tlsCfg
	}

	go func() {
		<-ctx.Done()
		_ = srv.Close()
	}()

	logger.Printf("imap listening on %s", cfg.IMAP.Addr)
	if srv.TLSConfig != nil {
		if err := srv.ListenAndServeTLS(); err != nil {
			log.Fatalf("imap tls server failed: %v", err)
		}
		return
	}
	if err := srv.ListenAndServe(); err != nil {
		log.Fatalf("imap server failed: %v", err)
	}
}

func loadTLSConfig(cfg config.Config) *tls.Config {
	if cfg.IMAP.TLSCertFile == "" || cfg.IMAP.TLSKeyFile == "" {
		return nil
	}
	cert, err := tls.LoadX509KeyPair(cfg.IMAP.TLSCertFile, cfg.IMAP.TLSKeyFile)
	if err != nil {
		return nil
	}
	return &tls.Config{
		MinVersion:   tls.VersionTLS12,
		Certificates: []tls.Certificate{cert},
	}
}
