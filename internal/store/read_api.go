package store

import (
	"context"
	"database/sql"
	"fmt"
	"strings"
	"time"
)

type OrganizationSummary struct {
	ID   string `json:"id"`
	Slug string `json:"slug"`
	Name string `json:"name"`
	Role string `json:"role"`
}

type DomainSummary struct {
	ID             string `json:"id"`
	OrganizationID string `json:"organization_id"`
	DomainName     string `json:"domain_name"`
	SMTPHost       string `json:"smtp_host"`
	IMAPHost       string `json:"imap_host"`
	IsActive       bool   `json:"is_active"`
}

type MailboxSummary struct {
	ID             string `json:"id"`
	OrganizationID string `json:"organization_id"`
	DomainID       string `json:"domain_id"`
	DomainName     string `json:"domain_name"`
	LocalPart      string `json:"local_part"`
	Email          string `json:"email"`
	DisplayName    string `json:"display_name"`
	IsActive       bool   `json:"is_active"`
}

type MemberSummary struct {
	OrganizationID string `json:"organization_id"`
	UserID         string `json:"user_id"`
	Email          string `json:"email"`
	FullName       string `json:"full_name"`
	Role           string `json:"role"`
}

type InviteSummary struct {
	ID             string    `json:"id"`
	OrganizationID string    `json:"organization_id"`
	InvitedEmail   string    `json:"email"`
	Role           string    `json:"role"`
	Status         string    `json:"status"`
	ExpiresAt      time.Time `json:"expires_at"`
}

type APIKeySummary struct {
	ID             string     `json:"id"`
	OrganizationID string     `json:"organization_id"`
	Label          string     `json:"label"`
	Scopes         []string   `json:"scopes"`
	IsActive       bool       `json:"is_active"`
	ExpiresAt      *time.Time `json:"expires_at,omitempty"`
	LastUsedAt     *time.Time `json:"last_used_at,omitempty"`
}

type FolderSummary struct {
	ID          string `json:"id"`
	MailboxID   string `json:"mailbox_id"`
	Name        string `json:"name"`
	UIDValidity int64  `json:"uid_validity"`
	UIDNext     int64  `json:"uid_next"`
	Subscribed  bool   `json:"is_subscribed"`
}

type MessageSummary struct {
	ID             string    `json:"id"`
	MailboxID      string    `json:"mailbox_id"`
	FolderID       string    `json:"folder_id"`
	UID            int64     `json:"uid"`
	SequenceNumber int64     `json:"sequence_number"`
	Subject        string    `json:"subject"`
	FromEmail      string    `json:"from_email"`
	ToEmail        string    `json:"to_email"`
	DateUTC        time.Time `json:"date_utc"`
	Flags          []string  `json:"flags"`
	SizeBytes      int64     `json:"size_bytes"`
}

type MessageDetail struct {
	MessageSummary
	BodyText      string `json:"body_text"`
	BodyHTML      string `json:"body_html"`
	RawInline     string `json:"raw_inline"`
	RawStorageKey string `json:"raw_storage_key"`
}

func (s *Store) ResolveOrganizationForUser(ctx context.Context, userID, organizationID string) (string, error) {
	if strings.TrimSpace(organizationID) != "" {
		ok, err := s.IsOrganizationMember(ctx, organizationID, userID)
		if err != nil {
			return "", err
		}
		if !ok {
			return "", fmt.Errorf("organization access denied")
		}
		return organizationID, nil
	}
	var orgID string
	err := s.db.QueryRow(ctx, `
		SELECT om.organization_id::text
		FROM organization_members om
		WHERE om.user_id = $1::uuid
		ORDER BY om.joined_at ASC
		LIMIT 1
	`, userID).Scan(&orgID)
	if err != nil {
		if err == sql.ErrNoRows {
			return "", fmt.Errorf("no organization membership found")
		}
		return "", err
	}
	return orgID, nil
}

func (s *Store) ListUserOrganizations(ctx context.Context, userID string) ([]OrganizationSummary, error) {
	rows, err := s.db.Query(ctx, `
		SELECT o.id::text, o.slug::text, o.name, om.role::text
		FROM organization_members om
		JOIN organizations o ON o.id = om.organization_id
		WHERE om.user_id = $1::uuid
		ORDER BY o.created_at ASC
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []OrganizationSummary{}
	for rows.Next() {
		var item OrganizationSummary
		if err := rows.Scan(&item.ID, &item.Slug, &item.Name, &item.Role); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) ListDomainsByOrganization(ctx context.Context, organizationID string) ([]DomainSummary, error) {
	rows, err := s.db.Query(ctx, `
		SELECT id::text, organization_id::text, domain_name::text, COALESCE(smtp_host,''), COALESCE(imap_host,''), is_active
		FROM mail_domains
		WHERE organization_id = $1::uuid
		ORDER BY domain_name ASC
	`, organizationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []DomainSummary{}
	for rows.Next() {
		var item DomainSummary
		if err := rows.Scan(&item.ID, &item.OrganizationID, &item.DomainName, &item.SMTPHost, &item.IMAPHost, &item.IsActive); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) ListMailboxesByOrganization(ctx context.Context, organizationID string) ([]MailboxSummary, error) {
	rows, err := s.db.Query(ctx, `
		SELECT m.id::text, m.organization_id::text, m.domain_id::text, d.domain_name::text, m.local_part::text,
		       LOWER(m.local_part || '@' || d.domain_name)::text, COALESCE(m.display_name,''), m.is_active
		FROM mailboxes m
		JOIN mail_domains d ON d.id = m.domain_id
		WHERE m.organization_id = $1::uuid
		ORDER BY d.domain_name ASC, m.local_part ASC
	`, organizationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []MailboxSummary{}
	for rows.Next() {
		var item MailboxSummary
		if err := rows.Scan(
			&item.ID,
			&item.OrganizationID,
			&item.DomainID,
			&item.DomainName,
			&item.LocalPart,
			&item.Email,
			&item.DisplayName,
			&item.IsActive,
		); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) ListMembersByOrganization(ctx context.Context, organizationID string) ([]MemberSummary, error) {
	rows, err := s.db.Query(ctx, `
		SELECT om.organization_id::text, u.id::text, u.email::text, COALESCE(u.full_name,''), om.role::text
		FROM organization_members om
		JOIN users u ON u.id = om.user_id
		WHERE om.organization_id = $1::uuid
		ORDER BY u.email ASC
	`, organizationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []MemberSummary{}
	for rows.Next() {
		var item MemberSummary
		if err := rows.Scan(&item.OrganizationID, &item.UserID, &item.Email, &item.FullName, &item.Role); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) ListInvitesByOrganization(ctx context.Context, organizationID string) ([]InviteSummary, error) {
	rows, err := s.db.Query(ctx, `
		SELECT id::text, organization_id::text, invited_email::text, role::text, status::text, expires_at
		FROM organization_member_invites
		WHERE organization_id = $1::uuid
		ORDER BY created_at DESC
	`, organizationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []InviteSummary{}
	for rows.Next() {
		var item InviteSummary
		if err := rows.Scan(&item.ID, &item.OrganizationID, &item.InvitedEmail, &item.Role, &item.Status, &item.ExpiresAt); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) ListOrganizationAPIKeys(ctx context.Context, organizationID string) ([]APIKeySummary, error) {
	rows, err := s.db.Query(ctx, `
		SELECT id::text, organization_id::text, label, scopes, is_active, expires_at, last_used_at
		FROM organization_api_keys
		WHERE organization_id = $1::uuid
		ORDER BY created_at DESC
	`, organizationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []APIKeySummary{}
	for rows.Next() {
		var item APIKeySummary
		var expiresAt sql.NullTime
		var lastUsedAt sql.NullTime
		if err := rows.Scan(&item.ID, &item.OrganizationID, &item.Label, &item.Scopes, &item.IsActive, &expiresAt, &lastUsedAt); err != nil {
			return nil, err
		}
		if expiresAt.Valid {
			item.ExpiresAt = &expiresAt.Time
		}
		if lastUsedAt.Valid {
			item.LastUsedAt = &lastUsedAt.Time
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) ListOrganizationWebhooks(ctx context.Context, organizationID string) ([]OrganizationWebhook, error) {
	rows, err := s.db.Query(ctx, `
		SELECT id::text, organization_id::text, url, signing_secret, event_filters, is_active
		FROM organization_webhooks
		WHERE organization_id = $1::uuid
		ORDER BY created_at DESC
	`, organizationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []OrganizationWebhook{}
	for rows.Next() {
		var item OrganizationWebhook
		if err := rows.Scan(&item.ID, &item.OrganizationID, &item.URL, &item.SigningSecret, &item.EventFilters, &item.IsActive); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) UserCanAccessDomain(ctx context.Context, userID, domainName string) (bool, error) {
	var ok bool
	err := s.db.QueryRow(ctx, `
		SELECT EXISTS(
			SELECT 1
			FROM mail_domains d
			JOIN organization_members om ON om.organization_id = d.organization_id
			WHERE om.user_id = $1::uuid
			  AND LOWER(d.domain_name::text) = LOWER($2)
			  AND d.is_active = TRUE
		)
	`, userID, strings.TrimSpace(domainName)).Scan(&ok)
	return ok, err
}

func (s *Store) ListMailboxesForUser(ctx context.Context, userID, organizationID string) ([]MailboxSummary, error) {
	rows, err := s.db.Query(ctx, `
		SELECT m.id::text, m.organization_id::text, m.domain_id::text, d.domain_name::text, m.local_part::text,
		       LOWER(m.local_part || '@' || d.domain_name)::text, COALESCE(m.display_name,''), m.is_active
		FROM mailboxes m
		JOIN mail_domains d ON d.id = m.domain_id
		JOIN organization_members om ON om.organization_id = m.organization_id
		WHERE om.user_id = $1::uuid
		  AND m.organization_id = $2::uuid
		  AND m.is_active = TRUE
		ORDER BY d.domain_name ASC, m.local_part ASC
	`, userID, organizationID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []MailboxSummary{}
	for rows.Next() {
		var item MailboxSummary
		if err := rows.Scan(
			&item.ID,
			&item.OrganizationID,
			&item.DomainID,
			&item.DomainName,
			&item.LocalPart,
			&item.Email,
			&item.DisplayName,
			&item.IsActive,
		); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) ListFoldersForMailboxByUser(ctx context.Context, userID, mailboxID string) ([]FolderSummary, error) {
	rows, err := s.db.Query(ctx, `
		SELECT f.id::text, f.mailbox_id::text, f.name::text, f.uidvalidity, f.uidnext, f.is_subscribed
		FROM mailbox_folders f
		JOIN mailboxes m ON m.id = f.mailbox_id
		JOIN organization_members om ON om.organization_id = m.organization_id
		WHERE om.user_id = $1::uuid
		  AND f.mailbox_id = $2::uuid
		ORDER BY f.name ASC
	`, userID, mailboxID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []FolderSummary{}
	for rows.Next() {
		var item FolderSummary
		if err := rows.Scan(&item.ID, &item.MailboxID, &item.Name, &item.UIDValidity, &item.UIDNext, &item.Subscribed); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) ListMessagesForFolderByUser(ctx context.Context, userID, folderID string, limit, offset int) ([]MessageSummary, error) {
	rows, err := s.db.Query(ctx, `
		SELECT mm.id::text, mm.mailbox_id::text, mm.folder_id::text, mm.uid, mm.sequence_number,
		       COALESCE(mm.subject,''), COALESCE(mm.from_email,''), COALESCE(mm.to_email,''),
		       mm.date_utc, mm.flags, mm.size_bytes
		FROM mailbox_messages mm
		JOIN mailboxes m ON m.id = mm.mailbox_id
		JOIN organization_members om ON om.organization_id = m.organization_id
		WHERE om.user_id = $1::uuid
		  AND mm.folder_id = $2::uuid
		ORDER BY mm.sequence_number DESC
		LIMIT $3 OFFSET $4
	`, userID, folderID, limit, offset)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []MessageSummary{}
	for rows.Next() {
		var item MessageSummary
		if err := rows.Scan(
			&item.ID,
			&item.MailboxID,
			&item.FolderID,
			&item.UID,
			&item.SequenceNumber,
			&item.Subject,
			&item.FromEmail,
			&item.ToEmail,
			&item.DateUTC,
			&item.Flags,
			&item.SizeBytes,
		); err != nil {
			return nil, err
		}
		out = append(out, item)
	}
	return out, rows.Err()
}

func (s *Store) GetMessageByIDForUser(ctx context.Context, userID, messageID string) (MessageDetail, error) {
	var item MessageDetail
	err := s.db.QueryRow(ctx, `
		SELECT mm.id::text, mm.mailbox_id::text, mm.folder_id::text, mm.uid, mm.sequence_number,
		       COALESCE(mm.subject,''), COALESCE(mm.from_email,''), COALESCE(mm.to_email,''),
		       mm.date_utc, mm.flags, mm.size_bytes,
		       COALESCE(mm.body_text,''), COALESCE(mm.body_html,''), COALESCE(mm.raw_inline,''), COALESCE(mm.raw_storage_key,'')
		FROM mailbox_messages mm
		JOIN mailboxes m ON m.id = mm.mailbox_id
		JOIN organization_members om ON om.organization_id = m.organization_id
		WHERE om.user_id = $1::uuid
		  AND mm.id = $2::uuid
	`, userID, messageID).Scan(
		&item.ID,
		&item.MailboxID,
		&item.FolderID,
		&item.UID,
		&item.SequenceNumber,
		&item.Subject,
		&item.FromEmail,
		&item.ToEmail,
		&item.DateUTC,
		&item.Flags,
		&item.SizeBytes,
		&item.BodyText,
		&item.BodyHTML,
		&item.RawInline,
		&item.RawStorageKey,
	)
	return item, err
}
