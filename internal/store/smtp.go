package store

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5"
)

func (s *Store) AuthenticateSMTPMailbox(ctx context.Context, username, password string) (string, error) {
	sum := sha256.Sum256([]byte(password))
	var mailbox string
	err := s.db.QueryRow(ctx, `
		SELECT LOWER(m.local_part || '@' || d.domain_name)::text
		FROM mailbox_smtp_credentials c
		JOIN mailboxes m ON m.id = c.mailbox_id
		JOIN mail_domains d ON d.id = m.domain_id
		WHERE c.username = $1
		  AND c.password_hash = $2
		  AND c.is_active = TRUE
		  AND m.is_active = TRUE
		  AND d.is_active = TRUE
	`, strings.ToLower(strings.TrimSpace(username)), sum[:]).Scan(&mailbox)
	if err != nil {
		if err == sql.ErrNoRows {
			return "", fmt.Errorf("invalid smtp credentials")
		}
		return "", err
	}
	_, _ = s.db.Exec(ctx, `UPDATE mailbox_smtp_credentials SET last_used_at = NOW(), updated_at = NOW() WHERE username = $1`, strings.ToLower(strings.TrimSpace(username)))
	return mailbox, nil
}

func (s *Store) RecipientExists(ctx context.Context, email string) (bool, error) {
	email = strings.ToLower(strings.TrimSpace(email))
	if email == "" || !strings.Contains(email, "@") {
		return false, nil
	}
	local, domain, _ := strings.Cut(email, "@")
	var ok bool
	err := s.db.QueryRow(ctx, `
		SELECT EXISTS(
			SELECT 1
			FROM mailboxes m
			JOIN mail_domains d ON d.id = m.domain_id
			WHERE LOWER(m.local_part) = $1
			  AND LOWER(d.domain_name::text) = $2
			  AND m.is_active = TRUE
			  AND d.is_active = TRUE
		)
	`, local, domain).Scan(&ok)
	return ok, err
}

func (s *Store) ResolveAutoconfigByDomain(ctx context.Context, domain string) (smtpHost string, imapHost string, ok bool, err error) {
	var smtp sql.NullString
	var imap sql.NullString
	err = s.db.QueryRow(ctx, `
		SELECT smtp_host, imap_host
		FROM mail_domains
		WHERE LOWER(domain_name::text) = LOWER($1)
		  AND is_active = TRUE
	`, strings.TrimSpace(domain)).Scan(&smtp, &imap)
	if err != nil {
		if err == pgx.ErrNoRows || err == sql.ErrNoRows {
			return "", "", false, nil
		}
		return "", "", false, err
	}
	return smtp.String, imap.String, true, nil
}
