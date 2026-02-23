CREATE TABLE IF NOT EXISTS orchestrator_nodes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    node_name TEXT NOT NULL UNIQUE,
    node_role TEXT NOT NULL DEFAULT 'orchestrator',
    is_healthy BOOLEAN NOT NULL DEFAULT TRUE,
    last_heartbeat_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_orchestrator_nodes_heartbeat
    ON orchestrator_nodes (last_heartbeat_at DESC);

CREATE TABLE IF NOT EXISTS orchestrator_leases (
    lease_name TEXT PRIMARY KEY,
    owner_node_id UUID NOT NULL REFERENCES orchestrator_nodes(id) ON DELETE CASCADE,
    acquired_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    expires_at TIMESTAMPTZ NOT NULL,
    metadata JSONB NOT NULL DEFAULT '{}'::JSONB
);

CREATE INDEX IF NOT EXISTS idx_orchestrator_leases_expires
    ON orchestrator_leases (expires_at);
