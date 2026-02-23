package store

import (
	"context"
	"encoding/json"
	"fmt"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"
)

const LeaderLockKey int64 = 20260223

type Store struct {
	db *pgxpool.Pool
}

func New(db *pgxpool.Pool) *Store {
	return &Store{db: db}
}

type OutboxEvent struct {
	ID         int64
	StreamName string
	Payload    []byte
}

func (s *Store) UpsertNodeHeartbeat(ctx context.Context, nodeName, role string) error {
	_, err := s.db.Exec(ctx, `
		INSERT INTO orchestrator_nodes (node_name, node_role, is_healthy, last_heartbeat_at, updated_at)
		VALUES ($1, $2, TRUE, NOW(), NOW())
		ON CONFLICT (node_name) DO UPDATE
		SET node_role = EXCLUDED.node_role,
		    is_healthy = TRUE,
		    last_heartbeat_at = NOW(),
		    updated_at = NOW()
	`, nodeName, role)
	return err
}

func (s *Store) TryLeaderLock(ctx context.Context) (bool, error) {
	var ok bool
	err := s.db.QueryRow(ctx, `SELECT pg_try_advisory_lock($1)`, LeaderLockKey).Scan(&ok)
	return ok, err
}

func (s *Store) UnlockLeader(ctx context.Context) error {
	_, err := s.db.Exec(ctx, `SELECT pg_advisory_unlock($1)`, LeaderLockKey)
	return err
}

func (s *Store) FetchPendingOutbox(ctx context.Context, limit int) ([]OutboxEvent, error) {
	rows, err := s.db.Query(ctx, `
		SELECT id, stream_name, payload::text
		FROM outbox_events
		WHERE status IN ('pending', 'failed')
		  AND next_attempt_at <= NOW()
		ORDER BY id ASC
		LIMIT $1
	`, limit)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]OutboxEvent, 0, limit)
	for rows.Next() {
		var (
			e       OutboxEvent
			payload string
		)
		if err := rows.Scan(&e.ID, &e.StreamName, &payload); err != nil {
			return nil, err
		}
		e.Payload = []byte(payload)
		out = append(out, e)
	}
	return out, rows.Err()
}

func (s *Store) MarkOutboxPublished(ctx context.Context, id int64) error {
	_, err := s.db.Exec(ctx, `
		UPDATE outbox_events
		SET status='published', published_at=NOW(), updated_at=NOW()
		WHERE id=$1
	`, id)
	return err
}

func (s *Store) MarkOutboxFailed(ctx context.Context, id int64, errMsg string, retryAfter time.Duration) error {
	_, err := s.db.Exec(ctx, `
		UPDATE outbox_events
		SET status='failed',
		    publish_attempts=publish_attempts+1,
		    last_error=$2,
		    next_attempt_at=NOW()+$3::interval,
		    updated_at=NOW()
		WHERE id=$1
	`, id, errMsg, fmt.Sprintf("%f seconds", retryAfter.Seconds()))
	return err
}

func (s *Store) InsertJobEvent(ctx context.Context, jobID, tenantID, stream, eventType, errMsg string, payload any) error {
	data, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	_, err = s.db.Exec(ctx, `
		INSERT INTO job_events(job_request_id, tenant_id, stream_name, event_type, error_message, payload)
		VALUES (NULLIF($1, '')::uuid, NULLIF($2, '')::uuid, $3, $4, NULLIF($5, ''), $6::jsonb)
	`, jobID, tenantID, stream, eventType, errMsg, string(data))
	return err
}
