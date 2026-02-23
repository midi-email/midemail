package push

import (
	"context"
	"encoding/json"
	"fmt"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/store"
)

type Service struct {
	cfg        config.PushConfig
	store      *store.Store
	fcmSender  Sender
	apnsSender Sender
}

func NewService(cfg config.PushConfig, st *store.Store) *Service {
	return &Service{
		cfg:        cfg,
		store:      st,
		fcmSender:  NewFCMSender(cfg),
		apnsSender: NewAPNsSender(cfg),
	}
}

func (s *Service) RegisterDevice(ctx context.Context, userID, platform, deviceToken, appID, environment string) (string, error) {
	if err := s.store.ValidatePushPlatform(platform); err != nil {
		return "", err
	}
	return s.store.UpsertPushDevice(ctx, userID, platform, deviceToken, appID, environment)
}

func (s *Service) SendToUser(ctx context.Context, orgID, userID, title, body string, data map[string]any) (string, int, error) {
	if !s.cfg.Enabled {
		return "", 0, fmt.Errorf("push notifications are disabled")
	}

	payloadJSON, _ := json.Marshal(data)
	notificationID, err := s.store.CreatePushNotification(ctx, orgID, userID, title, body, string(payloadJSON))
	if err != nil {
		return "", 0, err
	}

	devices, err := s.store.ListActivePushDevicesByUser(ctx, userID)
	if err != nil {
		return "", 0, err
	}

	sentCount := 0
	for _, d := range devices {
		deliveryID, err := s.store.CreatePushDelivery(ctx, notificationID, d.ID, d.Platform)
		if err != nil {
			continue
		}

		provider := s.providerForPlatform(d.Platform)
		if provider == nil {
			_ = s.store.MarkPushDeliveryFailed(ctx, deliveryID, "provider not configured")
			continue
		}

		msgID, err := provider.Send(ctx, d.DeviceToken, Payload{
			Title: title,
			Body:  body,
			Data:  data,
		})
		if err != nil {
			_ = s.store.MarkPushDeliveryFailed(ctx, deliveryID, err.Error())
			continue
		}
		_ = s.store.MarkPushDeliverySent(ctx, deliveryID, msgID)
		sentCount++
	}

	_ = s.store.MarkPushNotificationSentIfAnySuccess(ctx, notificationID)
	return notificationID, sentCount, nil
}

func (s *Service) providerForPlatform(platform string) Sender {
	switch platform {
	case "fcm":
		return s.fcmSender
	case "apns":
		if !s.cfg.APNsEnabled {
			return nil
		}
		return s.apnsSender
	default:
		return nil
	}
}
