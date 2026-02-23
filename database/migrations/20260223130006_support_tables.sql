CREATE TABLE IF NOT EXISTS job_events (
    id BIGSERIAL PRIMARY KEY,
    job_request_id UUID REFERENCES job_requests(id) ON DELETE SET NULL,
    tenant_id UUID REFERENCES tenants(id) ON DELETE SET NULL,
    stream_name TEXT NOT NULL,
    event_type TEXT NOT NULL,
    error_message TEXT,
    payload JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_job_events_job_created
    ON job_events (job_request_id, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_job_events_stream_created
    ON job_events (stream_name, created_at DESC);

CREATE TABLE IF NOT EXISTS job_leases (
    lease_key TEXT PRIMARY KEY,
    owner_node TEXT NOT NULL,
    leased_until TIMESTAMPTZ NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_job_leases_expiry
    ON job_leases (leased_until);

CREATE TABLE IF NOT EXISTS sender_pools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    pool_key TEXT NOT NULL,
    stream_name TEXT NOT NULL DEFAULT 'jobs.send',
    weight INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_sender_pool UNIQUE (tenant_id, pool_key)
);

CREATE TABLE IF NOT EXISTS receiver_pools (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_id UUID REFERENCES tenants(id) ON DELETE CASCADE,
    pool_key TEXT NOT NULL,
    stream_name TEXT NOT NULL DEFAULT 'jobs.receive',
    weight INTEGER NOT NULL DEFAULT 1,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_receiver_pool UNIQUE (tenant_id, pool_key)
);
