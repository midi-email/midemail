package push

import (
	"bytes"
	"context"
	"encoding/json"
	"fmt"
	"net/http"
	"strings"
	"time"

	"github.com/golang-jwt/jwt/v5"

	"github.com/pc/midemail/internal/config"
)

type Sender interface {
	Send(ctx context.Context, token string, payload Payload) (providerMessageID string, err error)
}

type Payload struct {
	Title string         `json:"title"`
	Body  string         `json:"body"`
	Data  map[string]any `json:"data"`
}

type FCMSender struct {
	serverKey string
	client    *http.Client
}

func NewFCMSender(cfg config.PushConfig) *FCMSender {
	return &FCMSender{
		serverKey: cfg.FCMServerKey,
		client:    &http.Client{Timeout: 10 * time.Second},
	}
}

func (s *FCMSender) Send(ctx context.Context, token string, payload Payload) (string, error) {
	if strings.TrimSpace(s.serverKey) == "" {
		return "", fmt.Errorf("fcm server key not configured")
	}
	body := map[string]any{
		"to": token,
		"notification": map[string]string{
			"title": payload.Title,
			"body":  payload.Body,
		},
		"data": payload.Data,
	}
	b, _ := json.Marshal(body)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, "https://fcm.googleapis.com/fcm/send", bytes.NewReader(b))
	if err != nil {
		return "", err
	}
	req.Header.Set("Authorization", "key="+s.serverKey)
	req.Header.Set("Content-Type", "application/json")
	resp, err := s.client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("fcm returned status %d", resp.StatusCode)
	}
	return fmt.Sprintf("fcm:%d", time.Now().UnixNano()), nil
}

type APNsSender struct {
	keyID      string
	teamID     string
	bundleID   string
	privatePEM string
	useSandbox bool
	client     *http.Client
}

func NewAPNsSender(cfg config.PushConfig) *APNsSender {
	return &APNsSender{
		keyID:      cfg.APNsKeyID,
		teamID:     cfg.APNsTeamID,
		bundleID:   cfg.APNsBundleID,
		privatePEM: cfg.APNsPrivateKeyPEM,
		useSandbox: cfg.APNsUseSandbox,
		client:     &http.Client{Timeout: 10 * time.Second},
	}
}

func (s *APNsSender) Send(ctx context.Context, token string, payload Payload) (string, error) {
	if s.keyID == "" || s.teamID == "" || s.bundleID == "" || s.privatePEM == "" {
		return "", fmt.Errorf("apns not fully configured")
	}
	signer, err := jwt.ParseECPrivateKeyFromPEM([]byte(s.privatePEM))
	if err != nil {
		return "", err
	}
	claims := jwt.MapClaims{
		"iss": s.teamID,
		"iat": time.Now().Unix(),
	}
	j := jwt.NewWithClaims(jwt.SigningMethodES256, claims)
	j.Header["kid"] = s.keyID
	jwtToken, err := j.SignedString(signer)
	if err != nil {
		return "", err
	}

	host := "https://api.push.apple.com"
	if s.useSandbox {
		host = "https://api.sandbox.push.apple.com"
	}
	body := map[string]any{
		"aps": map[string]any{
			"alert": map[string]string{
				"title": payload.Title,
				"body":  payload.Body,
			},
			"sound": "default",
		},
		"data": payload.Data,
	}
	b, _ := json.Marshal(body)
	req, err := http.NewRequestWithContext(ctx, http.MethodPost, host+"/3/device/"+token, bytes.NewReader(b))
	if err != nil {
		return "", err
	}
	req.Header.Set("authorization", "bearer "+jwtToken)
	req.Header.Set("apns-topic", s.bundleID)
	req.Header.Set("content-type", "application/json")
	resp, err := s.client.Do(req)
	if err != nil {
		return "", err
	}
	defer resp.Body.Close()
	if resp.StatusCode < 200 || resp.StatusCode >= 300 {
		return "", fmt.Errorf("apns returned status %d", resp.StatusCode)
	}
	return fmt.Sprintf("apns:%d", time.Now().UnixNano()), nil
}
