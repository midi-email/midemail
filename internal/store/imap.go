package store

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"fmt"
	"strings"
	"time"
)

type IMAPMailbox struct {
	ID          string
	Name        string
	UIDValidity uint32
	UIDNext     uint32
}

type IMAPMessage struct {
	ID        string
	UID       uint32
	Seq       uint32
	Subject   string
	From      string
	To        string
	Date      time.Time
	Flags     []string
	BodyText  string
	BodyHTML  string
	RawInline string
	RawKey    string
}

func (s *Store) AuthenticateIMAPMailbox(ctx context.Context, username, password string) (mailboxID string, emailAddress string, err error) {
	sum := sha256.Sum256([]byte(password))
	err = s.db.QueryRow(ctx, `
		SELECT m.id::text, LOWER(m.local_part || '@' || d.domain_name)::text
		FROM mailbox_imap_credentials c
		JOIN mailboxes m ON m.id = c.mailbox_id
		JOIN mail_domains d ON d.id = m.domain_id
		WHERE c.username = $1
		  AND c.password_hash = $2
		  AND c.is_active = TRUE
		  AND m.is_active = TRUE
		  AND d.is_active = TRUE
	`, strings.ToLower(strings.TrimSpace(username)), sum[:]).Scan(&mailboxID, &emailAddress)
	if err != nil {
		if err == sql.ErrNoRows {
			return "", "", fmt.Errorf("invalid imap credentials")
		}
		return "", "", err
	}
	_, _ = s.db.Exec(ctx, `UPDATE mailbox_imap_credentials SET last_used_at = NOW(), updated_at = NOW() WHERE username = $1`, strings.ToLower(strings.TrimSpace(username)))
	return mailboxID, emailAddress, nil
}

func (s *Store) ListIMAPMailboxes(ctx context.Context, mailboxID string) ([]IMAPMailbox, error) {
	rows, err := s.db.Query(ctx, `
		SELECT id::text, name::text, uidvalidity, uidnext
		FROM mailbox_folders
		WHERE mailbox_id = $1::uuid
		ORDER BY name ASC
	`, mailboxID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []IMAPMailbox{}
	for rows.Next() {
		var m IMAPMailbox
		if err := rows.Scan(&m.ID, &m.Name, &m.UIDValidity, &m.UIDNext); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}

func (s *Store) GetIMAPMailboxByName(ctx context.Context, mailboxID, name string) (IMAPMailbox, error) {
	var m IMAPMailbox
	err := s.db.QueryRow(ctx, `
		SELECT id::text, name::text, uidvalidity, uidnext
		FROM mailbox_folders
		WHERE mailbox_id = $1::uuid
		  AND LOWER(name::text) = LOWER($2)
	`, mailboxID, name).Scan(&m.ID, &m.Name, &m.UIDValidity, &m.UIDNext)
	return m, err
}

func (s *Store) EnsureDefaultFolders(ctx context.Context, mailboxID string) error {
	defaults := []string{"INBOX", "Sent", "Drafts", "Trash", "Junk"}
	for _, name := range defaults {
		_, err := s.db.Exec(ctx, `
			INSERT INTO mailbox_folders(mailbox_id, name, is_subscribed)
			VALUES ($1::uuid, $2, TRUE)
			ON CONFLICT (mailbox_id, name) DO NOTHING
		`, mailboxID, name)
		if err != nil {
			return err
		}
	}
	return nil
}

func (s *Store) ListIMAPMessages(ctx context.Context, folderID string) ([]IMAPMessage, error) {
	rows, err := s.db.Query(ctx, `
		SELECT id::text, uid, sequence_number, COALESCE(subject,''), COALESCE(from_email,''), COALESCE(to_email,''),
		       date_utc, flags, COALESCE(body_text,''), COALESCE(body_html,''), COALESCE(raw_inline,''), COALESCE(raw_storage_key,'')
		FROM mailbox_messages
		WHERE folder_id = $1::uuid
		ORDER BY sequence_number ASC
	`, folderID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()
	out := []IMAPMessage{}
	for rows.Next() {
		var msg IMAPMessage
		if err := rows.Scan(&msg.ID, &msg.UID, &msg.Seq, &msg.Subject, &msg.From, &msg.To, &msg.Date, &msg.Flags, &msg.BodyText, &msg.BodyHTML, &msg.RawInline, &msg.RawKey); err != nil {
			return nil, err
		}
		out = append(out, msg)
	}
	return out, rows.Err()
}

func (s *Store) UpdateIMAPFlags(ctx context.Context, messageIDs []string, flags []string) error {
	if len(messageIDs) == 0 {
		return nil
	}
	_, err := s.db.Exec(ctx, `
		UPDATE mailbox_messages
		SET flags = $2, updated_at = NOW()
		WHERE id = ANY($1::uuid[])
	`, messageIDs, flags)
	return err
}

func (s *Store) ExpungeDeleted(ctx context.Context, folderID string) error {
	_, err := s.db.Exec(ctx, `
		DELETE FROM mailbox_messages
		WHERE folder_id = $1::uuid
		  AND flags @> ARRAY['\Deleted']::text[]
	`, folderID)
	return err
}
