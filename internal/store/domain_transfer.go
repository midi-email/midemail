package store

import (
	"context"
	"fmt"
)

type DomainSnapshot struct {
	DomainName string          `json:"domain_name"`
	Mailboxes  []DomainMailbox `json:"mailboxes"`
	Folders    []DomainFolder  `json:"folders"`
	Messages   []DomainMessage `json:"messages"`
}

type DomainMailbox struct {
	ID          string `json:"id"`
	LocalPart   string `json:"local_part"`
	DisplayName string `json:"display_name"`
	IsActive    bool   `json:"is_active"`
}

type DomainFolder struct {
	ID          string `json:"id"`
	MailboxID   string `json:"mailbox_id"`
	MailboxName string `json:"mailbox_name"`
	Name        string `json:"name"`
	Subscribed  bool   `json:"is_subscribed"`
}

type DomainMessage struct {
	ID            string   `json:"id"`
	MailboxID     string   `json:"mailbox_id"`
	FolderID      string   `json:"folder_id"`
	UID           uint32   `json:"uid"`
	Sequence      uint32   `json:"sequence_number"`
	MessageID     string   `json:"message_id"`
	Subject       string   `json:"subject"`
	FromEmail     string   `json:"from_email"`
	ToEmail       string   `json:"to_email"`
	Flags         []string `json:"flags"`
	BodyText      string   `json:"body_text"`
	BodyHTML      string   `json:"body_html"`
	RawInline     string   `json:"raw_inline"`
	RawStorageKey string   `json:"raw_storage_key"`
	SizeBytes     int64    `json:"size_bytes"`
}

func (s *Store) ExportDomainSnapshot(ctx context.Context, domainName string) (DomainSnapshot, error) {
	domainID, err := s.domainIDByName(ctx, domainName)
	if err != nil {
		return DomainSnapshot{}, err
	}

	snapshot := DomainSnapshot{DomainName: domainName}
	mailboxes, err := s.listDomainMailboxes(ctx, domainID)
	if err != nil {
		return DomainSnapshot{}, err
	}
	snapshot.Mailboxes = mailboxes

	folders, err := s.listDomainFolders(ctx, domainID)
	if err != nil {
		return DomainSnapshot{}, err
	}
	snapshot.Folders = folders

	messages, err := s.listDomainMessages(ctx, domainID)
	if err != nil {
		return DomainSnapshot{}, err
	}
	snapshot.Messages = messages
	return snapshot, nil
}

func (s *Store) ImportDomainSnapshot(ctx context.Context, domainName string, snapshot DomainSnapshot) error {
	domainID, err := s.domainIDByName(ctx, domainName)
	if err != nil {
		return err
	}

	tx, err := s.db.Begin(ctx)
	if err != nil {
		return err
	}
	defer tx.Rollback(ctx)

	mailboxIDMap := make(map[string]string, len(snapshot.Mailboxes))
	for _, mb := range snapshot.Mailboxes {
		var mailboxID string
		err := tx.QueryRow(ctx, `
			INSERT INTO mailboxes(organization_id, user_id, domain_id, local_part, display_name, is_active)
			SELECT organization_id, NULL, $1::uuid, $2, $3, $4
			FROM mail_domains
			WHERE id = $1::uuid
			ON CONFLICT (domain_id, local_part) DO UPDATE
			SET display_name = EXCLUDED.display_name,
			    is_active = EXCLUDED.is_active,
			    updated_at = NOW()
			RETURNING id::text
		`, domainID, mb.LocalPart, mb.DisplayName, mb.IsActive).Scan(&mailboxID)
		if err != nil {
			return fmt.Errorf("upsert mailbox %s: %w", mb.LocalPart, err)
		}
		mailboxIDMap[mb.ID] = mailboxID
	}

	folderIDMap := make(map[string]string, len(snapshot.Folders))
	for _, f := range snapshot.Folders {
		newMailboxID := mailboxIDMap[f.MailboxID]
		if newMailboxID == "" {
			continue
		}
		var folderID string
		err := tx.QueryRow(ctx, `
			INSERT INTO mailbox_folders(mailbox_id, name, is_subscribed)
			VALUES ($1::uuid, $2, $3)
			ON CONFLICT (mailbox_id, name) DO UPDATE
			SET is_subscribed = EXCLUDED.is_subscribed,
			    updated_at = NOW()
			RETURNING id::text
		`, newMailboxID, f.Name, f.Subscribed).Scan(&folderID)
		if err != nil {
			return fmt.Errorf("upsert folder %s: %w", f.Name, err)
		}
		folderIDMap[f.ID] = folderID
	}

	for _, msg := range snapshot.Messages {
		newMailboxID := mailboxIDMap[msg.MailboxID]
		newFolderID := folderIDMap[msg.FolderID]
		if newMailboxID == "" || newFolderID == "" {
			continue
		}
		_, err := tx.Exec(ctx, `
			INSERT INTO mailbox_messages(
				mailbox_id, folder_id, uid, sequence_number, message_id, subject, from_email, to_email,
				flags, body_text, body_html, raw_storage_key, raw_inline, size_bytes
			)
			VALUES (
				$1::uuid, $2::uuid, $3, $4, NULLIF($5,''), NULLIF($6,''), NULLIF($7,''), NULLIF($8,''),
				$9, NULLIF($10,''), NULLIF($11,''), NULLIF($12,''), NULLIF($13,''), $14
			)
			ON CONFLICT (folder_id, uid) DO UPDATE
			SET sequence_number = EXCLUDED.sequence_number,
			    message_id = EXCLUDED.message_id,
			    subject = EXCLUDED.subject,
			    from_email = EXCLUDED.from_email,
			    to_email = EXCLUDED.to_email,
			    flags = EXCLUDED.flags,
			    body_text = EXCLUDED.body_text,
			    body_html = EXCLUDED.body_html,
			    raw_storage_key = EXCLUDED.raw_storage_key,
			    raw_inline = EXCLUDED.raw_inline,
			    size_bytes = EXCLUDED.size_bytes,
			    updated_at = NOW()
		`, newMailboxID, newFolderID, msg.UID, msg.Sequence, msg.MessageID, msg.Subject, msg.FromEmail, msg.ToEmail,
			msg.Flags, msg.BodyText, msg.BodyHTML, msg.RawStorageKey, msg.RawInline, msg.SizeBytes)
		if err != nil {
			return fmt.Errorf("upsert message uid=%d: %w", msg.UID, err)
		}
	}

	return tx.Commit(ctx)
}

func (s *Store) domainIDByName(ctx context.Context, domainName string) (string, error) {
	var domainID string
	err := s.db.QueryRow(ctx, `
		SELECT id::text
		FROM mail_domains
		WHERE LOWER(domain_name::text) = LOWER($1)
		  AND is_active = TRUE
	`, domainName).Scan(&domainID)
	if err != nil {
		return "", fmt.Errorf("domain %s not found: %w", domainName, err)
	}
	return domainID, nil
}

func (s *Store) listDomainMailboxes(ctx context.Context, domainID string) ([]DomainMailbox, error) {
	rows, err := s.db.Query(ctx, `
		SELECT id::text, local_part::text, COALESCE(display_name,''), is_active
		FROM mailboxes
		WHERE domain_id = $1::uuid
		ORDER BY local_part
	`, domainID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []DomainMailbox{}
	for rows.Next() {
		var m DomainMailbox
		if err := rows.Scan(&m.ID, &m.LocalPart, &m.DisplayName, &m.IsActive); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}

func (s *Store) listDomainFolders(ctx context.Context, domainID string) ([]DomainFolder, error) {
	rows, err := s.db.Query(ctx, `
		SELECT f.id::text, f.mailbox_id::text, m.local_part::text, f.name::text, f.is_subscribed
		FROM mailbox_folders f
		JOIN mailboxes m ON m.id = f.mailbox_id
		WHERE m.domain_id = $1::uuid
		ORDER BY m.local_part, f.name
	`, domainID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []DomainFolder{}
	for rows.Next() {
		var f DomainFolder
		if err := rows.Scan(&f.ID, &f.MailboxID, &f.MailboxName, &f.Name, &f.Subscribed); err != nil {
			return nil, err
		}
		out = append(out, f)
	}
	return out, rows.Err()
}

func (s *Store) listDomainMessages(ctx context.Context, domainID string) ([]DomainMessage, error) {
	rows, err := s.db.Query(ctx, `
		SELECT mm.id::text, mm.mailbox_id::text, mm.folder_id::text, mm.uid, mm.sequence_number,
		       COALESCE(mm.message_id,''), COALESCE(mm.subject,''), COALESCE(mm.from_email,''), COALESCE(mm.to_email,''),
		       mm.flags, COALESCE(mm.body_text,''), COALESCE(mm.body_html,''), COALESCE(mm.raw_inline,''), COALESCE(mm.raw_storage_key,''), mm.size_bytes
		FROM mailbox_messages mm
		JOIN mailboxes m ON m.id = mm.mailbox_id
		WHERE m.domain_id = $1::uuid
		ORDER BY mm.folder_id, mm.sequence_number
	`, domainID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []DomainMessage{}
	for rows.Next() {
		var m DomainMessage
		if err := rows.Scan(
			&m.ID, &m.MailboxID, &m.FolderID, &m.UID, &m.Sequence, &m.MessageID,
			&m.Subject, &m.FromEmail, &m.ToEmail, &m.Flags, &m.BodyText, &m.BodyHTML,
			&m.RawInline, &m.RawStorageKey, &m.SizeBytes,
		); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}
