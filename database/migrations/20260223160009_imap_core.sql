CREATE TABLE IF NOT EXISTS mailbox_imap_credentials (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mailbox_id UUID NOT NULL REFERENCES mailboxes(id) ON DELETE CASCADE,
    username CITEXT NOT NULL,
    password_hash BYTEA NOT NULL,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    last_used_at TIMESTAMPTZ,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_mailbox_imap_username UNIQUE (username)
);

CREATE INDEX IF NOT EXISTS idx_mailbox_imap_credentials_active
    ON mailbox_imap_credentials (mailbox_id, is_active);

CREATE TABLE IF NOT EXISTS mailbox_folders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mailbox_id UUID NOT NULL REFERENCES mailboxes(id) ON DELETE CASCADE,
    name CITEXT NOT NULL,
    is_subscribed BOOLEAN NOT NULL DEFAULT TRUE,
    uidvalidity BIGINT NOT NULL DEFAULT 1,
    uidnext BIGINT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_mailbox_folder UNIQUE (mailbox_id, name)
);

CREATE TABLE IF NOT EXISTS mailbox_messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mailbox_id UUID NOT NULL REFERENCES mailboxes(id) ON DELETE CASCADE,
    folder_id UUID NOT NULL REFERENCES mailbox_folders(id) ON DELETE CASCADE,
    uid BIGINT NOT NULL,
    sequence_number BIGINT NOT NULL,
    message_id TEXT,
    subject TEXT,
    from_email TEXT,
    to_email TEXT,
    date_utc TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    flags TEXT[] NOT NULL DEFAULT '{}'::TEXT[],
    body_text TEXT,
    body_html TEXT,
    raw_storage_key TEXT,
    raw_inline TEXT,
    size_bytes BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    CONSTRAINT uq_mailbox_folder_uid UNIQUE (folder_id, uid),
    CONSTRAINT uq_mailbox_folder_seq UNIQUE (folder_id, sequence_number)
);

CREATE INDEX IF NOT EXISTS idx_mailbox_messages_folder_seq
    ON mailbox_messages (folder_id, sequence_number);

CREATE INDEX IF NOT EXISTS idx_mailbox_messages_folder_uid
    ON mailbox_messages (folder_id, uid);
