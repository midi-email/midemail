CREATE TABLE IF NOT EXISTS mail_domains (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    domain_name CITEXT NOT NULL UNIQUE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    dkim_selector TEXT,
    dkim_private_key_pem TEXT,
    smtp_host TEXT,
    imap_host TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_mail_domains_org_active
    ON mail_domains (organization_id, is_active);

CREATE TABLE IF NOT EXISTS mailboxes (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    organization_id UUID NOT NULL REFERENCES organizations(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,
    domain_id UUID NOT NULL REFERENCES mail_domains(id) ON DELETE CASCADE,
    local_part CITEXT NOT NULL,
    display_name TEXT,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_mailbox_localpart_domain UNIQUE (domain_id, local_part)
);

CREATE INDEX IF NOT EXISTS idx_mailboxes_user
    ON mailboxes (user_id, is_active);

CREATE TABLE IF NOT EXISTS mailbox_smtp_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mailbox_id UUID NOT NULL REFERENCES mailboxes(id) ON DELETE CASCADE,
    username CITEXT NOT NULL,
    password_hash BYTEA NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_mailbox_smtp_username UNIQUE (username)
);

CREATE INDEX IF NOT EXISTS idx_mailbox_smtp_credentials_active
    ON mailbox_smtp_credentials (mailbox_id, is_active);
