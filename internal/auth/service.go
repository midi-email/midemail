package auth

import (
	"context"
	"crypto/sha256"
	"fmt"
	"time"

	"github.com/pc/midemail/internal/store"
)

type Service struct {
	store  *store.Store
	jwt    *JWTManager
	google *GoogleAuth
}

func NewService(store *store.Store, jwtManager *JWTManager, google *GoogleAuth) *Service {
	return &Service{
		store:  store,
		jwt:    jwtManager,
		google: google,
	}
}

func (s *Service) GoogleLoginURL(state string) string {
	return s.google.LoginURL(state)
}

func (s *Service) LoginWithGoogleCode(ctx context.Context, code string) (User, TokenPair, error) {
	token, err := s.google.ExchangeCode(ctx, code)
	if err != nil {
		return User{}, TokenPair{}, err
	}
	profile, err := s.google.FetchProfile(ctx, token)
	if err != nil {
		return User{}, TokenPair{}, err
	}
	expiry := token.Expiry
	user, err := s.store.UpsertGoogleUser(
		ctx,
		profile.Email,
		profile.Name,
		profile.Picture,
		profile.ProviderUserID,
		token.AccessToken,
		token.RefreshToken,
		&expiry,
	)
	if err != nil {
		return User{}, TokenPair{}, err
	}

	authUser := User{
		ID:        user.ID,
		Email:     user.Email,
		FullName:  user.FullName,
		AvatarURL: user.AvatarURL,
	}
	tokens, refreshHash, err := s.jwt.IssueTokens(authUser)
	if err != nil {
		return User{}, TokenPair{}, err
	}
	if err := s.store.CreateRefreshToken(ctx, authUser.ID, refreshHash, s.jwt.RefreshExpiry(time.Now().UTC())); err != nil {
		return User{}, TokenPair{}, err
	}
	return authUser, tokens, nil
}

func (s *Service) Refresh(ctx context.Context, refreshToken string) (TokenPair, error) {
	userID, err := s.store.ConsumeRefreshToken(ctx, refreshToken)
	if err != nil {
		return TokenPair{}, err
	}
	user, err := s.store.GetUserByID(ctx, userID)
	if err != nil {
		return TokenPair{}, err
	}
	tokens, refreshHash, err := s.jwt.IssueTokens(User{
		ID:        user.ID,
		Email:     user.Email,
		FullName:  user.FullName,
		AvatarURL: user.AvatarURL,
	})
	if err != nil {
		return TokenPair{}, err
	}
	if err := s.store.CreateRefreshToken(ctx, user.ID, refreshHash, s.jwt.RefreshExpiry(time.Now().UTC())); err != nil {
		return TokenPair{}, err
	}
	return tokens, nil
}

func (s *Service) CreateOrganization(ctx context.Context, ownerUserID, slug, name string) (string, error) {
	return s.store.CreateOrganizationWithOwner(ctx, ownerUserID, slug, name)
}

func (s *Service) InviteMember(ctx context.Context, orgID, invitedEmail, role, inviterUserID string, ttl time.Duration) (Invite, string, error) {
	if ttl <= 0 {
		ttl = 7 * 24 * time.Hour
	}
	token, tokenHash, err := GenerateOpaqueToken()
	if err != nil {
		return Invite{}, "", err
	}
	expiresAt := time.Now().UTC().Add(ttl)
	inviteID, err := s.store.CreateMemberInvite(ctx, orgID, invitedEmail, role, inviterUserID, tokenHash, expiresAt)
	if err != nil {
		return Invite{}, "", err
	}
	return Invite{
		ID:        inviteID,
		OrgID:     orgID,
		Email:     invitedEmail,
		Role:      role,
		ExpiresAt: expiresAt,
	}, token, nil
}

func (s *Service) AcceptInvite(ctx context.Context, inviteToken, userID string) (string, string, error) {
	sum := sha256.Sum256([]byte(inviteToken))
	orgID, role, err := s.store.AcceptInvite(ctx, sum[:], userID)
	if err != nil {
		return "", "", err
	}
	return orgID, role, nil
}

func (s *Service) Authenticate(accessToken string) (*Claims, error) {
	if accessToken == "" {
		return nil, fmt.Errorf("access token required")
	}
	return s.jwt.ValidateAccessToken(accessToken)
}
