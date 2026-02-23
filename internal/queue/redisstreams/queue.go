package redisstreams

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/redis/go-redis/v9"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/jobs"
)

type Queue struct {
	client *redis.Client
}

type Message struct {
	Stream string
	ID     string
	Job    jobs.Envelope
}

func New(cfg config.RedisConfig) *Queue {
	return &Queue{
		client: redis.NewClient(&redis.Options{
			Addr:     cfg.Addr,
			Username: cfg.Username,
			Password: cfg.Password,
			DB:       cfg.DB,
		}),
	}
}

func (q *Queue) Close() error {
	return q.client.Close()
}

func (q *Queue) Ping(ctx context.Context) error {
	return q.client.Ping(ctx).Err()
}

func (q *Queue) EnsureGroup(ctx context.Context, stream, group string) error {
	err := q.client.XGroupCreateMkStream(ctx, stream, group, "0").Err()
	if err == nil || err.Error() == "BUSYGROUP Consumer Group name already exists" {
		return nil
	}
	return err
}

func (q *Queue) Publish(ctx context.Context, stream string, env jobs.Envelope) (string, error) {
	if err := env.Validate(); err != nil {
		return "", err
	}
	raw, err := json.Marshal(env)
	if err != nil {
		return "", err
	}
	return q.client.XAdd(ctx, &redis.XAddArgs{
		Stream: stream,
		Values: map[string]any{"job": string(raw)},
	}).Result()
}

func (q *Queue) Consume(ctx context.Context, stream, group, consumer string, count int64, block time.Duration) ([]Message, error) {
	result, err := q.client.XReadGroup(ctx, &redis.XReadGroupArgs{
		Group:    group,
		Consumer: consumer,
		Streams:  []string{stream, ">"},
		Count:    count,
		Block:    block,
	}).Result()
	if err != nil {
		if err == redis.Nil {
			return nil, nil
		}
		return nil, err
	}
	return flatten(result)
}

func (q *Queue) Ack(ctx context.Context, stream, group, id string) error {
	return q.client.XAck(ctx, stream, group, id).Err()
}

func (q *Queue) ClaimStale(ctx context.Context, stream, group, consumer string, minIdle time.Duration, count int64, start string) ([]Message, string, error) {
	msgs, next, err := q.client.XAutoClaim(ctx, &redis.XAutoClaimArgs{
		Stream:   stream,
		Group:    group,
		Consumer: consumer,
		MinIdle:  minIdle,
		Start:    start,
		Count:    count,
	}).Result()
	if err != nil {
		if err == redis.Nil {
			return nil, "0-0", nil
		}
		return nil, start, err
	}
	out, err := flatten([]redis.XStream{{Stream: stream, Messages: msgs}})
	return out, next, err
}

func (q *Queue) MoveToDLQ(ctx context.Context, dlqStream string, env jobs.Envelope, reason string) (string, error) {
	enriched := struct {
		jobs.Envelope
		DeadLetterReason string `json:"dead_letter_reason"`
	}{
		Envelope:         env,
		DeadLetterReason: reason,
	}
	raw, err := json.Marshal(enriched)
	if err != nil {
		return "", err
	}
	return q.client.XAdd(ctx, &redis.XAddArgs{
		Stream: dlqStream,
		Values: map[string]any{"job": string(raw)},
	}).Result()
}

func (q *Queue) PublishRetry(ctx context.Context, retryStream string, env jobs.Envelope, retryAt time.Time) (string, error) {
	raw, err := json.Marshal(env)
	if err != nil {
		return "", err
	}
	return q.client.XAdd(ctx, &redis.XAddArgs{
		Stream: retryStream,
		Values: map[string]any{
			"job":      string(raw),
			"retry_at": retryAt.UTC().Format(time.RFC3339Nano),
		},
	}).Result()
}

func (q *Queue) StreamLen(ctx context.Context, stream string) (int64, error) {
	return q.client.XLen(ctx, stream).Result()
}

func flatten(streams []redis.XStream) ([]Message, error) {
	out := make([]Message, 0)
	for _, s := range streams {
		for _, m := range s.Messages {
			raw, ok := m.Values["job"]
			if !ok {
				return nil, fmt.Errorf("message %s missing job field", m.ID)
			}
			var env jobs.Envelope
			if err := decodeEnvelope(raw, &env); err != nil {
				return nil, fmt.Errorf("decode message %s: %w", m.ID, err)
			}
			out = append(out, Message{
				Stream: s.Stream,
				ID:     m.ID,
				Job:    env,
			})
		}
	}
	return out, nil
}

func decodeEnvelope(raw any, out *jobs.Envelope) error {
	switch v := raw.(type) {
	case string:
		return json.Unmarshal([]byte(v), out)
	case []byte:
		return json.Unmarshal(v, out)
	default:
		return fmt.Errorf("unsupported payload type %T", raw)
	}
}
