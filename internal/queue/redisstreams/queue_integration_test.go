package redisstreams

import (
	"context"
	"encoding/json"
	"os"
	"testing"
	"time"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/jobs"
)

func TestQueueLifecycleIntegration(t *testing.T) {
	redisAddr := os.Getenv("REDIS_ADDR")
	if redisAddr == "" {
		t.Skip("set REDIS_ADDR to run integration test")
	}

	q := New(config.RedisConfig{Addr: redisAddr})
	defer q.Close()
	ctx := context.Background()
	if err := q.Ping(ctx); err != nil {
		t.Fatalf("ping redis: %v", err)
	}

	stream := "itest.jobs.send"
	group := "itest-workers"
	consumerA := "itest-consumer-a"
	consumerB := "itest-consumer-b"
	retry := "itest.jobs.retry"
	dlq := "itest.jobs.dlq"
	_ = q.EnsureGroup(ctx, stream, group)

	payload, _ := json.Marshal(map[string]any{"mailbox": "inbox@example.com"})
	job := jobs.Envelope{
		JobID:       "job-1",
		JobType:     "receive",
		TenantID:    "aaaaaaaa-aaaa-aaaa-aaaa-aaaaaaaaaaaa",
		Payload:     payload,
		Attempt:     0,
		MaxAttempts: 3,
		ScheduledAt: time.Now().UTC(),
		CreatedAt:   time.Now().UTC(),
	}
	if _, err := q.Publish(ctx, stream, job); err != nil {
		t.Fatalf("publish: %v", err)
	}

	msgs, err := q.Consume(ctx, stream, group, consumerA, 1, time.Second)
	if err != nil {
		t.Fatalf("consume: %v", err)
	}
	if len(msgs) != 1 {
		t.Fatalf("expected 1 message, got %d", len(msgs))
	}

	claimed, _, err := q.ClaimStale(ctx, stream, group, consumerB, 0, 10, "0-0")
	if err != nil {
		t.Fatalf("claim stale: %v", err)
	}
	if len(claimed) < 1 {
		t.Fatalf("expected claimed messages")
	}

	if _, err := q.PublishRetry(ctx, retry, claimed[0].Job, time.Now().UTC().Add(time.Second)); err != nil {
		t.Fatalf("publish retry: %v", err)
	}
	if _, err := q.MoveToDLQ(ctx, dlq, claimed[0].Job, "simulated failure"); err != nil {
		t.Fatalf("move dlq: %v", err)
	}
	if err := q.Ack(ctx, stream, group, claimed[0].ID); err != nil {
		t.Fatalf("ack: %v", err)
	}
}
