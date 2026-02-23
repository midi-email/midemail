package store

import (
	"context"
	"database/sql"
	"fmt"
	"time"
)

type PushDevice struct {
	ID          string
	UserID      string
	Platform    string
	DeviceToken string
	AppID       string
	Environment string
	IsActive    bool
}

func (s *Store) UpsertPushDevice(ctx context.Context, userID, platform, deviceToken, appID, environment string) (string, error) {
	if environment == "" {
		environment = "prod"
	}
	var id string
	err := s.db.QueryRow(ctx, `
		INSERT INTO push_devices(user_id, platform, device_token, app_id, environment, is_active, last_seen_at, updated_at)
		VALUES ($1::uuid, $2::push_platform, $3, NULLIF($4,''), $5, TRUE, NOW(), NOW())
		ON CONFLICT (platform, device_token) DO UPDATE
		SET user_id = EXCLUDED.user_id,
		    app_id = EXCLUDED.app_id,
		    environment = EXCLUDED.environment,
		    is_active = TRUE,
		    last_seen_at = NOW(),
		    updated_at = NOW()
		RETURNING id::text
	`, userID, platform, deviceToken, appID, environment).Scan(&id)
	return id, err
}

func (s *Store) ListActivePushDevicesByUser(ctx context.Context, userID string) ([]PushDevice, error) {
	rows, err := s.db.Query(ctx, `
		SELECT id::text, user_id::text, platform::text, device_token, COALESCE(app_id,''), environment, is_active
		FROM push_devices
		WHERE user_id = $1::uuid
		  AND is_active = TRUE
		ORDER BY created_at ASC
	`, userID)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := []PushDevice{}
	for rows.Next() {
		var d PushDevice
		if err := rows.Scan(&d.ID, &d.UserID, &d.Platform, &d.DeviceToken, &d.AppID, &d.Environment, &d.IsActive); err != nil {
			return nil, err
		}
		out = append(out, d)
	}
	return out, rows.Err()
}

func (s *Store) CreatePushNotification(ctx context.Context, orgID, userID, title, body string, dataJSON string) (string, error) {
	var id string
	err := s.db.QueryRow(ctx, `
		INSERT INTO push_notifications(organization_id, user_id, title, body, data, status)
		VALUES (NULLIF($1,'')::uuid, $2::uuid, $3, $4, $5::jsonb, 'queued')
		RETURNING id::text
	`, orgID, userID, title, body, dataJSON).Scan(&id)
	return id, err
}

func (s *Store) CreatePushDelivery(ctx context.Context, notificationID, deviceID, platform string) (string, error) {
	var id string
	err := s.db.QueryRow(ctx, `
		INSERT INTO push_deliveries(notification_id, device_id, platform, status)
		VALUES ($1::uuid, $2::uuid, $3::push_platform, 'queued')
		RETURNING id::text
	`, notificationID, deviceID, platform).Scan(&id)
	return id, err
}

func (s *Store) MarkPushDeliverySent(ctx context.Context, deliveryID, providerMessageID string) error {
	_, err := s.db.Exec(ctx, `
		UPDATE push_deliveries
		SET status = 'sent',
		    provider_message_id = NULLIF($2,''),
		    attempts = attempts + 1,
		    sent_at = NOW(),
		    updated_at = NOW()
		WHERE id = $1::uuid
	`, deliveryID, providerMessageID)
	return err
}

func (s *Store) MarkPushDeliveryFailed(ctx context.Context, deliveryID, errMsg string) error {
	_, err := s.db.Exec(ctx, `
		UPDATE push_deliveries
		SET status = 'failed',
		    attempts = attempts + 1,
		    last_error = $2,
		    updated_at = NOW()
		WHERE id = $1::uuid
	`, deliveryID, errMsg)
	return err
}

func (s *Store) MarkPushNotificationSentIfAnySuccess(ctx context.Context, notificationID string) error {
	var sentCount int
	if err := s.db.QueryRow(ctx, `
		SELECT COUNT(*)
		FROM push_deliveries
		WHERE notification_id = $1::uuid
		  AND status = 'sent'
	`, notificationID).Scan(&sentCount); err != nil {
		return err
	}
	status := "queued"
	var sentAt any
	if sentCount > 0 {
		status = "sent"
		sentAt = time.Now().UTC()
	}
	_, err := s.db.Exec(ctx, `
		UPDATE push_notifications
		SET status = $2,
		    sent_at = $3
		WHERE id = $1::uuid
	`, notificationID, status, sentAt)
	return err
}

func (s *Store) DisablePushDeviceByToken(ctx context.Context, platform, deviceToken string) error {
	res, err := s.db.Exec(ctx, `
		UPDATE push_devices
		SET is_active = FALSE, updated_at = NOW()
		WHERE platform = $1::push_platform
		  AND device_token = $2
	`, platform, deviceToken)
	if err != nil {
		return err
	}
	if res.RowsAffected() == 0 {
		return sql.ErrNoRows
	}
	return nil
}

func (s *Store) ValidatePushPlatform(platform string) error {
	switch platform {
	case "fcm", "apns":
		return nil
	default:
		return fmt.Errorf("unsupported push platform: %s", platform)
	}
}
