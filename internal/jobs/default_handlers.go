package jobs

import (
	"context"
	"encoding/json"
	"fmt"
	"time"
)

func SenderHandler() Handler {
	return HandlerFunc(func(_ context.Context, env Envelope) error {
		var payload SMTPSendPayload
		if err := json.Unmarshal(env.Payload, &payload); err != nil {
			return fmt.Errorf("decode send payload: %w", err)
		}
		if payload.MailFrom == "" {
			return fmt.Errorf("missing sender")
		}
		if len(payload.RcptTo) == 0 {
			return fmt.Errorf("missing recipients")
		}
		if payload.Data == "" && payload.ObjectKey == "" {
			return fmt.Errorf("missing smtp data or object storage key")
		}
		time.Sleep(10 * time.Millisecond)
		return nil
	})
}

func ReceiverHandler() Handler {
	return HandlerFunc(func(_ context.Context, env Envelope) error {
		var payload SMTPReceivePayload
		if err := json.Unmarshal(env.Payload, &payload); err != nil {
			return fmt.Errorf("decode receive payload: %w", err)
		}
		if payload.MailFrom == "" {
			return fmt.Errorf("missing sender")
		}
		if len(payload.RcptTo) == 0 {
			return fmt.Errorf("missing recipients")
		}
		if payload.Data == "" && payload.ObjectKey == "" {
			return fmt.Errorf("missing smtp data or object storage key")
		}
		time.Sleep(10 * time.Millisecond)
		return nil
	})
}

func IMAPHandler() Handler {
	return HandlerFunc(func(_ context.Context, env Envelope) error {
		var payload IMAPPayload
		if err := json.Unmarshal(env.Payload, &payload); err != nil {
			return fmt.Errorf("decode imap payload: %w", err)
		}
		if payload.MailboxID == "" {
			return fmt.Errorf("missing mailbox id")
		}
		if payload.Action == "" {
			return fmt.Errorf("missing imap action")
		}
		time.Sleep(10 * time.Millisecond)
		return nil
	})
}
