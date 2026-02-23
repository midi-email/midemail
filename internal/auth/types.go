package auth

import "time"

type User struct {
	ID        string
	Email     string
	FullName  string
	AvatarURL string
}

type GoogleProfile struct {
	ProviderUserID string `json:"id"`
	Email          string `json:"email"`
	VerifiedEmail  bool   `json:"verified_email"`
	Name           string `json:"name"`
	Picture        string `json:"picture"`
}

type TokenPair struct {
	AccessToken  string `json:"access_token"`
	RefreshToken string `json:"refresh_token"`
	TokenType    string `json:"token_type"`
	ExpiresInSec int64  `json:"expires_in_sec"`
}

type Invite struct {
	ID        string
	OrgID     string
	Email     string
	Role      string
	ExpiresAt time.Time
}
