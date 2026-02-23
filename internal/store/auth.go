package store

import (
	"context"
	"crypto/sha256"
	"database/sql"
	"fmt"
	"time"
)

type UserRecord struct {
	ID        string
	Email     string
	FullName  string
	AvatarURL string
}

func (s *Store) UpsertGoogleUser(ctx context.Context, email, fullName, avatarURL, providerUserID, accessToken, refreshToken string, tokenExpiry *time.Time) (UserRecord, error) {
	tx, err := s.db.Begin(ctx)
	if err != nil {
		return UserRecord{}, err
	}
	defer tx.Rollback(ctx)

	var user UserRecord
	if err := tx.QueryRow(ctx, `
		INSERT INTO users(email, full_name, avatar_url, last_login_at, updated_at)
		VALUES ($1, $2, $3, NOW(), NOW())
		ON CONFLICT (email) DO UPDATE
		SET full_name = EXCLUDED.full_name,
		    avatar_url = EXCLUDED.avatar_url,
		    last_login_at = NOW(),
		    updated_at = NOW()
		RETURNING id::text, email::text, COALESCE(full_name,''), COALESCE(avatar_url,'')
	`, email, fullName, avatarURL).Scan(&user.ID, &user.Email, &user.FullName, &user.AvatarURL); err != nil {
		return UserRecord{}, err
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO oauth_accounts(user_id, provider, provider_user_id, email, access_token, refresh_token, token_expiry, profile, updated_at)
		VALUES ($1::uuid, 'google', $2, $3, $4, $5, $6, '{}'::jsonb, NOW())
		ON CONFLICT (provider, provider_user_id) DO UPDATE
		SET user_id = EXCLUDED.user_id,
		    email = EXCLUDED.email,
		    access_token = EXCLUDED.access_token,
		    refresh_token = EXCLUDED.refresh_token,
		    token_expiry = EXCLUDED.token_expiry,
		    updated_at = NOW()
	`, user.ID, providerUserID, email, nullableString(accessToken), nullableString(refreshToken), tokenExpiry)
	if err != nil {
		return UserRecord{}, err
	}

	if err := tx.Commit(ctx); err != nil {
		return UserRecord{}, err
	}
	return user, nil
}

func (s *Store) CreateRefreshToken(ctx context.Context, userID string, tokenHash []byte, expiresAt time.Time) error {
	_, err := s.db.Exec(ctx, `
		INSERT INTO auth_refresh_tokens(user_id, token_hash, expires_at)
		VALUES ($1::uuid, $2, $3)
	`, userID, tokenHash, expiresAt)
	return err
}

func (s *Store) ConsumeRefreshToken(ctx context.Context, token string) (string, error) {
	hash := sha256.Sum256([]byte(token))
	var userID string
	err := s.db.QueryRow(ctx, `
		UPDATE auth_refresh_tokens
		SET revoked_at = NOW(), updated_at = NOW()
		WHERE token_hash = $1
		  AND revoked_at IS NULL
		  AND expires_at > NOW()
		RETURNING user_id::text
	`, hash[:]).Scan(&userID)
	if err != nil {
		if err == sql.ErrNoRows {
			return "", fmt.Errorf("invalid refresh token")
		}
		return "", err
	}
	return userID, nil
}

func (s *Store) CreateOrganizationWithOwner(ctx context.Context, ownerUserID, slug, name string) (string, error) {
	tx, err := s.db.Begin(ctx)
	if err != nil {
		return "", err
	}
	defer tx.Rollback(ctx)

	var orgID string
	if err := tx.QueryRow(ctx, `
		INSERT INTO organizations(slug, name, owner_user_id)
		VALUES ($1, $2, $3::uuid)
		RETURNING id::text
	`, slug, name, ownerUserID).Scan(&orgID); err != nil {
		return "", err
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO organization_members(organization_id, user_id, role, invited_by_user_id)
		VALUES ($1::uuid, $2::uuid, 'owner', NULL)
	`, orgID, ownerUserID)
	if err != nil {
		return "", err
	}
	if err := tx.Commit(ctx); err != nil {
		return "", err
	}
	return orgID, nil
}

func (s *Store) CreateMemberInvite(ctx context.Context, orgID, invitedEmail, role, inviterUserID string, inviteTokenHash []byte, expiresAt time.Time) (string, error) {
	var inviteID string
	err := s.db.QueryRow(ctx, `
		INSERT INTO organization_member_invites(organization_id, invited_email, role, invited_by_user_id, invite_token_hash, expires_at)
		VALUES ($1::uuid, $2, $3::member_role, $4::uuid, $5, $6)
		RETURNING id::text
	`, orgID, invitedEmail, role, inviterUserID, inviteTokenHash, expiresAt).Scan(&inviteID)
	return inviteID, err
}

func (s *Store) AcceptInvite(ctx context.Context, inviteTokenHash []byte, userID string) (string, string, error) {
	tx, err := s.db.Begin(ctx)
	if err != nil {
		return "", "", err
	}
	defer tx.Rollback(ctx)

	var orgID string
	var role string
	err = tx.QueryRow(ctx, `
		UPDATE organization_member_invites
		SET status = 'accepted', accepted_by_user_id = $2::uuid, accepted_at = NOW(), updated_at = NOW()
		WHERE invite_token_hash = $1
		  AND status = 'pending'
		  AND expires_at > NOW()
		RETURNING organization_id::text, role::text
	`, inviteTokenHash, userID).Scan(&orgID, &role)
	if err != nil {
		if err == sql.ErrNoRows {
			return "", "", fmt.Errorf("invalid or expired invite")
		}
		return "", "", err
	}

	_, err = tx.Exec(ctx, `
		INSERT INTO organization_members(organization_id, user_id, role, invited_by_user_id)
		VALUES ($1::uuid, $2::uuid, $3::member_role, NULL)
		ON CONFLICT (organization_id, user_id) DO NOTHING
	`, orgID, userID, role)
	if err != nil {
		return "", "", err
	}
	if err := tx.Commit(ctx); err != nil {
		return "", "", err
	}
	return orgID, role, nil
}

func (s *Store) GetUserByID(ctx context.Context, userID string) (UserRecord, error) {
	var user UserRecord
	err := s.db.QueryRow(ctx, `
		SELECT id::text, email::text, COALESCE(full_name,''), COALESCE(avatar_url,'')
		FROM users
		WHERE id = $1::uuid
	`, userID).Scan(&user.ID, &user.Email, &user.FullName, &user.AvatarURL)
	return user, err
}

func (s *Store) IsOrganizationMember(ctx context.Context, organizationID, userID string) (bool, error) {
	var ok bool
	err := s.db.QueryRow(ctx, `
		SELECT EXISTS(
			SELECT 1
			FROM organization_members
			WHERE organization_id = $1::uuid
			  AND user_id = $2::uuid
		)
	`, organizationID, userID).Scan(&ok)
	return ok, err
}

func nullableString(v string) any {
	if v == "" {
		return nil
	}
	return v
}
