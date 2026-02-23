package main

import (
	"context"
	"fmt"
	"log"
	"os"
	"strconv"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/migrate"
)

func main() {
	if len(os.Args) < 2 {
		usage()
		os.Exit(1)
	}

	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("load config: %v", err)
	}

	ctx, cancel := context.WithTimeout(context.Background(), 30*time.Second)
	defer cancel()

	pool, err := pgxpool.New(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("connect db: %v", err)
	}
	defer pool.Close()

	runner := migrate.NewRunner(pool, cfg.MigrationsDir)
	cmd := os.Args[1]

	switch cmd {
	case "up":
		steps := optionalStepsArg(os.Args, 2, 0)
		if err := runner.Up(ctx, steps); err != nil {
			log.Fatalf("migrate up: %v", err)
		}
		fmt.Println("migrations applied")
	case "status":
		applied, files, err := runner.Status(ctx)
		if err != nil {
			log.Fatalf("migrate status: %v", err)
		}
		appliedSet := make(map[int64]bool, len(applied))
		for _, m := range applied {
			appliedSet[m.Version] = true
		}
		for _, m := range files {
			state := "pending"
			if appliedSet[m.Version] {
				state = "applied"
			}
			fmt.Printf("%06d %-35s %s\n", m.Version, m.Name, state)
		}
	case "version":
		v, err := runner.CurrentVersion(ctx)
		if err != nil {
			log.Fatalf("migrate version: %v", err)
		}
		fmt.Printf("%d\n", v)
	case "create":
		if len(os.Args) < 3 {
			log.Fatal("create requires migration name")
		}
		path, err := runner.Create(os.Args[2])
		if err != nil {
			log.Fatalf("migrate create: %v", err)
		}
		fmt.Printf("created:\n- %s\n", path)
	default:
		usage()
		os.Exit(1)
	}
}

func optionalStepsArg(args []string, idx, fallback int) int {
	if len(args) <= idx {
		return fallback
	}
	parsed, err := strconv.Atoi(args[idx])
	if err != nil || parsed < 1 {
		return fallback
	}
	return parsed
}

func usage() {
	fmt.Println(`Usage:
  migrate up [steps]
  migrate status
  migrate version
  migrate create <name>`)
}
