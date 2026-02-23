CREATE TYPE webhook_delivery_status AS ENUM ('queued', 'sending', 'succeeded', 'failed', 'dead_letter');

CREATE TABLE IF NOT EXISTS webhook_endpoints (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    description TEXT,
    signing_secret TEXT NOT NULL,
    event_filters TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
    timeout_ms INTEGER NOT NULL DEFAULT 10000,
    max_retries INTEGER NOT NULL DEFAULT 10,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT chk_webhook_endpoint_timeout_positive CHECK (timeout_ms > 0),
    CONSTRAINT chk_webhook_endpoint_retries_non_negative CHECK (max_retries >= 0)
);

CREATE INDEX IF NOT EXISTS idx_webhook_endpoints_tenant_active
    ON webhook_endpoints (tenant_id, is_active);

CREATE TABLE IF NOT EXISTS webhook_events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    source TEXT NOT NULL DEFAULT 'api',
    message_id UUID REFERENCES messages(id) ON DELETE SET NULL,
    payload JSONB NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_webhook_events_tenant_type
    ON webhook_events (tenant_id, event_type, created_at DESC);

CREATE TABLE IF NOT EXISTS webhook_deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
    webhook_event_id UUID NOT NULL REFERENCES webhook_events(id) ON DELETE CASCADE,
    endpoint_id UUID NOT NULL REFERENCES webhook_endpoints(id) ON DELETE CASCADE,
    job_request_id UUID REFERENCES job_requests(id) ON DELETE SET NULL,
    status webhook_delivery_status NOT NULL DEFAULT 'queued',
    attempt INTEGER NOT NULL DEFAULT 0,
    max_attempts INTEGER NOT NULL DEFAULT 10,
    scheduled_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    next_attempt_at TIMESTAMPTZ,
    started_at TIMESTAMPTZ,
    completed_at TIMESTAMPTZ,
    response_status INTEGER,
    response_headers JSONB,
    response_body TEXT,
    duration_ms INTEGER,
    last_error TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_delivery_endpoint_event UNIQUE (endpoint_id, webhook_event_id),
    CONSTRAINT chk_webhook_delivery_attempt_non_negative CHECK (attempt >= 0),
    CONSTRAINT chk_webhook_delivery_max_attempts_positive CHECK (max_attempts > 0)
);

CREATE INDEX IF NOT EXISTS idx_webhook_deliveries_schedule
    ON webhook_deliveries (status, next_attempt_at, scheduled_at)
    WHERE status IN ('queued', 'failed');
