package jobs

import (
	"encoding/json"
	"fmt"
	"time"
)

type Envelope struct {
	JobID        string          `json:"job_id"`
	JobType      string          `json:"job_type"`
	TenantID     string          `json:"tenant_id"`
	Domain       string          `json:"domain,omitempty"`
	Payload      json.RawMessage `json:"payload"`
	Attempt      int             `json:"attempt"`
	MaxAttempts  int             `json:"max_attempts"`
	ScheduledAt  time.Time       `json:"scheduled_at"`
	TraceID      string          `json:"trace_id,omitempty"`
	CreatedAt    time.Time       `json:"created_at"`
	StreamOrigin string          `json:"stream_origin,omitempty"`
}

func (e Envelope) Validate() error {
	if e.JobID == "" {
		return fmt.Errorf("job_id is required")
	}
	if e.JobType == "" {
		return fmt.Errorf("job_type is required")
	}
	if e.TenantID == "" {
		return fmt.Errorf("tenant_id is required")
	}
	if e.MaxAttempts < 1 {
		return fmt.Errorf("max_attempts must be >= 1")
	}
	if e.Attempt < 0 {
		return fmt.Errorf("attempt must be >= 0")
	}
	if e.CreatedAt.IsZero() {
		return fmt.Errorf("created_at is required")
	}
	if e.ScheduledAt.IsZero() {
		return fmt.Errorf("scheduled_at is required")
	}
	return nil
}
