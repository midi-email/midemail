package smtpserver

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"strings"
	"time"

	"github.com/google/uuid"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/jobs"
	"github.com/pc/midemail/internal/queue/redisstreams"
	"github.com/pc/midemail/internal/storage"
	"github.com/pc/midemail/internal/store"
)

type InboundHandler struct {
	queue       *redisstreams.Queue
	cfg         config.Config
	store       *store.Store
	logger      *log.Logger
	objectStore storage.ObjectStore
}

type SubmissionHandler struct {
	queue       *redisstreams.Queue
	cfg         config.Config
	store       *store.Store
	logger      *log.Logger
	objectStore storage.ObjectStore
}

func NewInboundHandler(queue *redisstreams.Queue, cfg config.Config, st *store.Store, logger *log.Logger) *InboundHandler {
	os, err := storage.NewObjectStore(cfg.Storage)
	if err != nil {
		logger.Printf("storage disabled for inbound handler: %v", err)
	}
	return &InboundHandler{queue: queue, cfg: cfg, store: st, logger: logger, objectStore: os}
}

func NewSubmissionHandler(queue *redisstreams.Queue, cfg config.Config, st *store.Store, logger *log.Logger) *SubmissionHandler {
	os, err := storage.NewObjectStore(cfg.Storage)
	if err != nil {
		logger.Printf("storage disabled for submission handler: %v", err)
	}
	return &SubmissionHandler{queue: queue, cfg: cfg, store: st, logger: logger, objectStore: os}
}

func (h *InboundHandler) Authenticate(context.Context, string, string) (string, error) {
	return "", nil
}

func (h *InboundHandler) ValidateRecipient(ctx context.Context, recipient string) error {
	ok, err := h.store.RecipientExists(ctx, recipient)
	if err != nil {
		return err
	}
	if !ok {
		return fmt.Errorf("recipient not found")
	}
	return nil
}

func (h *InboundHandler) HandleMessage(ctx context.Context, msg Message) error {
	data, objectKey := h.persistLargeRaw(ctx, "inbound", msg.Data)
	payload := jobs.SMTPReceivePayload{
		RemoteAddr: msg.RemoteAddr,
		MailFrom:   msg.MailFrom,
		RcptTo:     msg.RcptTo,
		Data:       data,
		ObjectKey:  objectKey,
	}
	raw, _ := json.Marshal(payload)
	env := jobs.Envelope{
		JobID:       uuid.NewString(),
		JobType:     "receive",
		TenantID:    systemTenantID,
		Payload:     raw,
		Attempt:     0,
		MaxAttempts: h.cfg.Worker.MaxAttempts,
		ScheduledAt: time.Now().UTC(),
		CreatedAt:   time.Now().UTC(),
	}
	_, err := h.queue.Publish(ctx, h.cfg.Streams.ReceiveStream, env)
	return err
}

func (h *SubmissionHandler) Authenticate(ctx context.Context, username, password string) (string, error) {
	return h.store.AuthenticateSMTPMailbox(ctx, username, password)
}

func (h *SubmissionHandler) ValidateRecipient(ctx context.Context, recipient string) error {
	// Outbound submission accepts external recipients.
	_, err := h.store.RecipientExists(ctx, recipient)
	if err != nil {
		return err
	}
	return nil
}

func (h *SubmissionHandler) HandleMessage(ctx context.Context, msg Message) error {
	data, objectKey := persistLargeRaw(ctx, h.objectStore, h.logger, "submission", msg.Data)
	payload := jobs.SMTPSendPayload{
		AuthMailbox: msg.AuthMailbox,
		MailFrom:    msg.MailFrom,
		RcptTo:      msg.RcptTo,
		Data:        data,
		ObjectKey:   objectKey,
	}
	raw, _ := json.Marshal(payload)
	env := jobs.Envelope{
		JobID:       uuid.NewString(),
		JobType:     "send",
		TenantID:    systemTenantID,
		Payload:     raw,
		Attempt:     0,
		MaxAttempts: h.cfg.Worker.MaxAttempts,
		ScheduledAt: time.Now().UTC(),
		CreatedAt:   time.Now().UTC(),
	}
	_, err := h.queue.Publish(ctx, h.cfg.Streams.SendStream, env)
	return err
}

const systemTenantID = "00000000-0000-0000-0000-000000000000"

func (h *InboundHandler) persistLargeRaw(ctx context.Context, prefix, data string) (string, string) {
	return persistLargeRaw(ctx, h.objectStore, h.logger, prefix, data)
}

func persistLargeRaw(ctx context.Context, os storage.ObjectStore, logger *log.Logger, prefix, data string) (string, string) {
	if os == nil {
		return data, ""
	}
	if len(data) < 1024*1024 {
		return data, ""
	}
	key := fmt.Sprintf("%s/%d-%s.eml", prefix, time.Now().UTC().UnixNano(), strings.ReplaceAll(uuid.NewString(), "-", ""))
	if _, err := os.Put(ctx, key, []byte(data), "message/rfc822"); err != nil {
		logger.Printf("failed to persist raw SMTP message key=%s err=%v", key, err)
		return data, ""
	}
	return "", key
}
