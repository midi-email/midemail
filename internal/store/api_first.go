package store

import (
	"context"
	"crypto/rand"
	"crypto/sha256"
	"crypto/subtle"
	"encoding/base64"
	"encoding/json"
	"fmt"
	"strings"
	"time"
)

type APIKeyPrincipal struct {
	OrganizationID string
	KeyID          string
	Scopes         []string
}

type OrganizationWebhook struct {
	ID             string   `json:"id"`
	OrganizationID string   `json:"organization_id"`
	URL            string   `json:"url"`
	SigningSecret  string   `json:"signing_secret"`
	EventFilters   []string `json:"event_filters"`
	IsActive       bool     `json:"is_active"`
}

func (s *Store) CreateOrganizationAPIKey(ctx context.Context, organizationID, label string, scopes []string, expiresAt *time.Time) (keyID, apiKey string, err error) {
	prefix, secret, err := generateKeyParts()
	if err != nil {
		return "", "", err
	}
	hash := sha256.Sum256([]byte(secret))
	apiKey = "midemail_" + prefix + "_" + secret

	err = s.db.QueryRow(ctx, `
		INSERT INTO organization_api_keys(organization_id, key_prefix, key_hash, label, scopes, expires_at)
		VALUES ($1::uuid, $2, $3, $4, $5, $6)
		RETURNING id::text
	`, organizationID, prefix, hash[:], label, scopes, expiresAt).Scan(&keyID)
	if err != nil {
		return "", "", err
	}
	return keyID, apiKey, nil
}

func (s *Store) AuthenticateOrganizationAPIKey(ctx context.Context, rawKey string) (APIKeyPrincipal, error) {
	prefix, secret, err := parseAPIKey(rawKey)
	if err != nil {
		return APIKeyPrincipal{}, err
	}

	var (
		keyID          string
		organizationID string
		storedHash     []byte
		scopes         []string
	)
	err = s.db.QueryRow(ctx, `
		SELECT id::text, organization_id::text, key_hash, scopes
		FROM organization_api_keys
		WHERE key_prefix = $1
		  AND is_active = TRUE
		  AND (expires_at IS NULL OR expires_at > NOW())
		LIMIT 1
	`, prefix).Scan(&keyID, &organizationID, &storedHash, &scopes)
	if err != nil {
		return APIKeyPrincipal{}, fmt.Errorf("invalid api key")
	}
	sum := sha256.Sum256([]byte(secret))
	if subtle.ConstantTimeCompare(sum[:], storedHash) != 1 {
		return APIKeyPrincipal{}, fmt.Errorf("invalid api key")
	}
	_, _ = s.db.Exec(ctx, `UPDATE organization_api_keys SET last_used_at = NOW(), updated_at = NOW() WHERE id = $1::uuid`, keyID)
	return APIKeyPrincipal{
		OrganizationID: organizationID,
		KeyID:          keyID,
		Scopes:         scopes,
	}, nil
}

func (s *Store) CreateMailDomain(ctx context.Context, organizationID, domainName, smtpHost, imapHost string) (string, error) {
	var id string
	err := s.db.QueryRow(ctx, `
		INSERT INTO mail_domains(organization_id, domain_name, smtp_host, imap_host, is_active)
		VALUES ($1::uuid, $2, NULLIF($3,''), NULLIF($4,''), TRUE)
		ON CONFLICT (domain_name) DO UPDATE
		SET smtp_host = COALESCE(EXCLUDED.smtp_host, mail_domains.smtp_host),
		    imap_host = COALESCE(EXCLUDED.imap_host, mail_domains.imap_host),
		    is_active = TRUE,
		    updated_at = NOW()
		RETURNING id::text
	`, organizationID, strings.ToLower(strings.TrimSpace(domainName)), smtpHost, imapHost).Scan(&id)
	return id, err
}

func (s *Store) CreateMailbox(ctx context.Context, organizationID, domainName, localPart, displayName string) (string, error) {
	var id string
	err := s.db.QueryRow(ctx, `
		WITH domain_row AS (
			SELECT id
			FROM mail_domains
			WHERE organization_id = $1::uuid
			  AND LOWER(domain_name::text) = LOWER($2)
			  AND is_active = TRUE
			LIMIT 1
		)
		INSERT INTO mailboxes(organization_id, domain_id, local_part, display_name, is_active)
		SELECT $1::uuid, domain_row.id, $3, NULLIF($4,''), TRUE
		FROM domain_row
		ON CONFLICT (domain_id, local_part) DO UPDATE
		SET display_name = EXCLUDED.display_name,
		    is_active = TRUE,
		    updated_at = NOW()
		RETURNING id::text
	`, organizationID, domainName, strings.ToLower(strings.TrimSpace(localPart)), displayName).Scan(&id)
	return id, err
}

func (s *Store) CreateOrganizationWebhook(ctx context.Context, organizationID, rawURL string, eventFilters []string) (OrganizationWebhook, error) {
	secret, err := generateSimpleSecret()
	if err != nil {
		return OrganizationWebhook{}, err
	}
	var out OrganizationWebhook
	err = s.db.QueryRow(ctx, `
		INSERT INTO organization_webhooks(organization_id, url, signing_secret, event_filters, is_active)
		VALUES ($1::uuid, $2, $3, $4, TRUE)
		RETURNING id::text, organization_id::text, url, signing_secret, event_filters, is_active
	`, organizationID, rawURL, secret, eventFilters).Scan(&out.ID, &out.OrganizationID, &out.URL, &out.SigningSecret, &out.EventFilters, &out.IsActive)
	if err != nil {
		return OrganizationWebhook{}, err
	}
	return out, nil
}

func (s *Store) EnqueueAPISendMail(ctx context.Context, organizationID string, payload any) error {
	_ = organizationID
	b, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	_, err = s.db.Exec(ctx, `
		INSERT INTO outbox_events(aggregate_type, aggregate_id, event_type, stream_name, payload, headers, status, next_attempt_at)
		VALUES ('mail', NULL, 'api.mail.send', 'jobs.send', $1::jsonb, '{}'::jsonb, 'pending', NOW())
	`, string(b))
	return err
}

func (s *Store) EnqueueAPIReceiveMail(ctx context.Context, organizationID string, payload any) error {
	_ = organizationID
	b, err := json.Marshal(payload)
	if err != nil {
		return err
	}
	_, err = s.db.Exec(ctx, `
		INSERT INTO outbox_events(aggregate_type, aggregate_id, event_type, stream_name, payload, headers, status, next_attempt_at)
		VALUES ('mail', NULL, 'api.mail.receive', 'jobs.receive', $1::jsonb, '{}'::jsonb, 'pending', NOW())
	`, string(b))
	return err
}

func generateKeyParts() (prefix string, secret string, err error) {
	prefixBytes := make([]byte, 8)
	secretBytes := make([]byte, 32)
	if _, err := rand.Read(prefixBytes); err != nil {
		return "", "", err
	}
	if _, err := rand.Read(secretBytes); err != nil {
		return "", "", err
	}
	prefix = base64.RawURLEncoding.EncodeToString(prefixBytes)
	secret = base64.RawURLEncoding.EncodeToString(secretBytes)
	return prefix, secret, nil
}

func parseAPIKey(raw string) (prefix string, secret string, err error) {
	raw = strings.TrimSpace(raw)
	parts := strings.Split(raw, "_")
	if len(parts) < 3 || parts[0] != "midemail" {
		return "", "", fmt.Errorf("invalid api key format")
	}
	return parts[1], parts[2], nil
}

func generateSimpleSecret() (string, error) {
	b := make([]byte, 24)
	if _, err := rand.Read(b); err != nil {
		return "", err
	}
	return base64.RawURLEncoding.EncodeToString(b), nil
}
