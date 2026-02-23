CREATE TYPE message_direction AS ENUM ('outbound', 'inbound');
CREATE TYPE message_status AS ENUM ('accepted', 'queued', 'processing', 'sent', 'received', 'failed', 'dead_letter');
CREATE TYPE recipient_type AS ENUM ('to', 'cc', 'bcc');
CREATE TYPE recipient_status AS ENUM ('queued', 'sent', 'failed', 'bounced', 'delivered');
CREATE TYPE job_status AS ENUM ('queued', 'running', 'retry_scheduled', 'succeeded', 'failed', 'dead_letter');
CREATE TYPE outbox_status AS ENUM ('pending', 'published', 'failed');

CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    external_id TEXT,
    direction message_direction NOT NULL,
    status message_status NOT NULL DEFAULT 'accepted',
    from_email TEXT,
    subject TEXT,
    body_text TEXT,
    body_html TEXT,
    headers JSONB NOT NULL DEFAULT '{}'::JSONB,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
    accepted_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    processed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_messages_external_per_tenant UNIQUE (tenant_id, external_id)
);

CREATE INDEX IF NOT EXISTS idx_messages_tenant_created_at
    ON messages (tenant_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_messages_status
    ON messages (status, created_at DESC);

CREATE TABLE IF NOT EXISTS message_recipients (
    id BIGSERIAL PRIMARY KEY,
    message_id UUID NOT NULL REFERENCES messages(id) ON DELETE CASCADE,
    recipient_type recipient_type NOT NULL,
    email CITEXT NOT NULL,
    display_name TEXT,
    status recipient_status NOT NULL DEFAULT 'queued',
    provider_message_id TEXT,
    attempts INTEGER NOT NULL DEFAULT 0,
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_message_recipients_message
    ON message_recipients (message_id, recipient_type);

CREATE TABLE IF NOT EXISTS job_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    message_id UUID REFERENCES messages(id) ON DELETE CASCADE,
    job_type TEXT NOT NULL,
    payload JSONB NOT NULL DEFAULT '{}'::JSONB,
    idempotency_key TEXT,
    status job_status NOT NULL DEFAULT 'queued',
    attempt INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 10,
    run_after TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    leased_until TIMESTAMPTZ,
    lease_owner TEXT,
    trace_id UUID,
    last_error TEXT,
    completed_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_job_attempts_non_negative CHECK (attempt >= 0),
    CONSTRAINT chk_job_max_attempts_positive CHECK (max_attempts > 0),
    CONSTRAINT uq_job_idempotency_per_tenant UNIQUE (tenant_id, idempotency_key)
);

CREATE INDEX IF NOT EXISTS idx_job_requests_dispatch
    ON job_requests (status, run_after, created_at)
    WHERE status IN ('queued', 'retry_scheduled');

CREATE INDEX IF NOT EXISTS idx_job_requests_lease
    ON job_requests (leased_until)
    WHERE status = 'running';

CREATE TABLE IF NOT EXISTS outbox_events (
    id BIGSERIAL PRIMARY KEY,
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    aggregate_type TEXT NOT NULL,
    aggregate_id UUID,
    event_type TEXT NOT NULL,
    stream_name TEXT NOT NULL,
    partition_key TEXT,
    payload JSONB NOT NULL,
    headers JSONB NOT NULL DEFAULT '{}'::JSONB,
    status outbox_status NOT NULL DEFAULT 'pending',
    publish_attempts INTEGER NOT NULL DEFAULT 0,
    next_attempt_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    published_at TIMESTAMPTZ,
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_outbox_pending
    ON outbox_events (status, next_attempt_at, id)
    WHERE status IN ('pending', 'failed');
