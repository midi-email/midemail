package config

import (
	"bufio"
	"fmt"
	"os"
	"path/filepath"
	"strconv"
	"strings"
	"time"
)

type Config struct {
	AppName       string
	NodeName      string
	HTTPAddr      string
	DatabaseURL   string
	MigrationsDir string
	SMTP          SMTPConfig
	IMAP          IMAPConfig
	Storage       StorageConfig
	Redis         RedisConfig
	Streams       StreamsConfig
	Worker        WorkerConfig
	Orchestrator  OrchestratorConfig
	Webhook       WebhookConfig
	Push          PushConfig
	Auth          AuthConfig
}

type RedisConfig struct {
	Addr     string
	Username string
	Password string
	DB       int
}

type SMTPConfig struct {
	InboundAddr       string
	SubmissionAddr    string
	Hostname          string
	TLSCertFile       string
	TLSKeyFile        string
	AllowInsecureAuth bool
	MaxMessageBytes   int
}

type IMAPConfig struct {
	Addr          string
	Hostname      string
	TLSCertFile   string
	TLSKeyFile    string
	AllowInsecure bool
}

type StorageConfig struct {
	Provider              string
	Bucket                string
	Region                string
	Endpoint              string
	AccessKeyID           string
	SecretAccessKey       string
	GCSCredentialsFile    string
	AzureConnectionString string
	Container             string
	LocalPath             string
	S3ForcePathStyle      bool
	BaseURL               string
}

type StreamsConfig struct {
	SendStream    string
	ReceiveStream string
	IMAPStream    string
	RetryStream   string
	DLQStream     string
	SenderGroup   string
	ReceiverGroup string
	IMAPGroup     string
	OrchGroup     string
}

type WorkerConfig struct {
	ConsumerName     string
	Concurrency      int
	PollBlockTimeout time.Duration
	BatchSize        int64
	ClaimIdleAfter   time.Duration
	ClaimBatchSize   int64
	MaxAttempts      int
	BaseRetryDelay   time.Duration
	MaxRetryDelay    time.Duration
	ReclaimInterval  time.Duration
}

type OrchestratorConfig struct {
	HeartbeatInterval time.Duration
	LeaderCheckEvery  time.Duration
	LeaseDuration     time.Duration
	OutboxBatchSize   int
	OutboxPollEvery   time.Duration
}

type WebhookConfig struct {
	DefaultTimeout time.Duration
	MaxRetries     int
}

type PushConfig struct {
	Enabled           bool
	FCMServerKey      string
	APNsEnabled       bool
	APNsKeyID         string
	APNsTeamID        string
	APNsBundleID      string
	APNsPrivateKeyPEM string
	APNsUseSandbox    bool
}

type AuthConfig struct {
	JWTIssuer       string
	JWTAudience     string
	JWTSecret       string
	AccessTokenTTL  time.Duration
	RefreshTokenTTL time.Duration
	GoogleClientID  string
	GoogleSecret    string
	GoogleRedirect  string
}

type envLookup struct {
	fileValues map[string]string
}

func Load() (Config, error) {
	lookup, err := newEnvLookup()
	if err != nil {
		return Config{}, err
	}

	cfg := Config{
		AppName:       lookup.string("APP_NAME", "midemail"),
		NodeName:      lookup.string("NODE_NAME", hostnameFallback()),
		HTTPAddr:      lookup.string("HTTP_ADDR", ":8080"),
		DatabaseURL:   lookup.string("DATABASE_URL", ""),
		MigrationsDir: lookup.string("MIGRATIONS_DIR", "database/migrations"),
		SMTP: SMTPConfig{
			InboundAddr:       lookup.string("SMTP_INBOUND_ADDR", ":2525"),
			SubmissionAddr:    lookup.string("SMTP_SUBMISSION_ADDR", ":2587"),
			Hostname:          lookup.string("SMTP_HOSTNAME", "mail.local"),
			TLSCertFile:       lookup.string("SMTP_TLS_CERT_FILE", ""),
			TLSKeyFile:        lookup.string("SMTP_TLS_KEY_FILE", ""),
			AllowInsecureAuth: lookup.bool("SMTP_ALLOW_INSECURE_AUTH", false),
			MaxMessageBytes:   lookup.int("SMTP_MAX_MESSAGE_BYTES", 25*1024*1024),
		},
		IMAP: IMAPConfig{
			Addr:          lookup.string("IMAP_ADDR", ":2993"),
			Hostname:      lookup.string("IMAP_HOSTNAME", "mail.local"),
			TLSCertFile:   lookup.string("IMAP_TLS_CERT_FILE", ""),
			TLSKeyFile:    lookup.string("IMAP_TLS_KEY_FILE", ""),
			AllowInsecure: lookup.bool("IMAP_ALLOW_INSECURE", false),
		},
		Storage: StorageConfig{
			Provider:              lookup.string("STORAGE_PROVIDER", "local"),
			Bucket:                lookup.string("STORAGE_BUCKET", ""),
			Region:                lookup.string("STORAGE_REGION", ""),
			Endpoint:              lookup.string("STORAGE_ENDPOINT", ""),
			AccessKeyID:           lookup.string("STORAGE_ACCESS_KEY_ID", ""),
			SecretAccessKey:       lookup.string("STORAGE_SECRET_ACCESS_KEY", ""),
			GCSCredentialsFile:    lookup.string("GCS_CREDENTIALS_FILE", ""),
			AzureConnectionString: lookup.string("AZURE_STORAGE_CONNECTION_STRING", ""),
			Container:             lookup.string("AZURE_STORAGE_CONTAINER", ""),
			LocalPath:             lookup.string("LOCAL_STORAGE_PATH", "var/storage"),
			S3ForcePathStyle:      lookup.bool("S3_FORCE_PATH_STYLE", true),
			BaseURL:               lookup.string("STORAGE_BASE_URL", ""),
		},
		Redis: RedisConfig{
			Addr:     lookup.string("REDIS_ADDR", "127.0.0.1:6379"),
			Username: lookup.string("REDIS_USERNAME", ""),
			Password: lookup.string("REDIS_PASSWORD", ""),
			DB:       lookup.int("REDIS_DB", 0),
		},
		Streams: StreamsConfig{
			SendStream:    lookup.string("STREAM_SEND", "jobs.send"),
			ReceiveStream: lookup.string("STREAM_RECEIVE", "jobs.receive"),
			IMAPStream:    lookup.string("STREAM_IMAP", "jobs.imap"),
			RetryStream:   lookup.string("STREAM_RETRY", "jobs.retry"),
			DLQStream:     lookup.string("STREAM_DLQ", "jobs.dlq"),
			SenderGroup:   lookup.string("STREAM_SENDER_GROUP", "sender-workers"),
			ReceiverGroup: lookup.string("STREAM_RECEIVER_GROUP", "receiver-workers"),
			IMAPGroup:     lookup.string("STREAM_IMAP_GROUP", "imap-workers"),
			OrchGroup:     lookup.string("STREAM_ORCH_GROUP", "orchestrators"),
		},
		Worker: WorkerConfig{
			ConsumerName:     lookup.string("WORKER_CONSUMER_NAME", hostnameFallback()),
			Concurrency:      lookup.int("WORKER_CONCURRENCY", 4),
			PollBlockTimeout: lookup.duration("WORKER_POLL_TIMEOUT", 3*time.Second),
			BatchSize:        int64(lookup.int("WORKER_BATCH_SIZE", 20)),
			ClaimIdleAfter:   lookup.duration("WORKER_CLAIM_IDLE_AFTER", 2*time.Minute),
			ClaimBatchSize:   int64(lookup.int("WORKER_CLAIM_BATCH_SIZE", 100)),
			MaxAttempts:      lookup.int("WORKER_MAX_ATTEMPTS", 10),
			BaseRetryDelay:   lookup.duration("WORKER_BASE_RETRY_DELAY", 5*time.Second),
			MaxRetryDelay:    lookup.duration("WORKER_MAX_RETRY_DELAY", 15*time.Minute),
			ReclaimInterval:  lookup.duration("WORKER_RECLAIM_INTERVAL", 30*time.Second),
		},
		Orchestrator: OrchestratorConfig{
			HeartbeatInterval: lookup.duration("ORCH_HEARTBEAT_INTERVAL", 5*time.Second),
			LeaderCheckEvery:  lookup.duration("ORCH_LEADER_CHECK_EVERY", 5*time.Second),
			LeaseDuration:     lookup.duration("ORCH_LEASE_DURATION", 30*time.Second),
			OutboxBatchSize:   lookup.int("ORCH_OUTBOX_BATCH_SIZE", 100),
			OutboxPollEvery:   lookup.duration("ORCH_OUTBOX_POLL_EVERY", 2*time.Second),
		},
		Webhook: WebhookConfig{
			DefaultTimeout: lookup.duration("WEBHOOK_DEFAULT_TIMEOUT", 10*time.Second),
			MaxRetries:     lookup.int("WEBHOOK_MAX_RETRIES", 10),
		},
		Push: PushConfig{
			Enabled:           lookup.bool("PUSH_ENABLED", false),
			FCMServerKey:      lookup.string("PUSH_FCM_SERVER_KEY", ""),
			APNsEnabled:       lookup.bool("PUSH_APNS_ENABLED", false),
			APNsKeyID:         lookup.string("PUSH_APNS_KEY_ID", ""),
			APNsTeamID:        lookup.string("PUSH_APNS_TEAM_ID", ""),
			APNsBundleID:      lookup.string("PUSH_APNS_BUNDLE_ID", ""),
			APNsPrivateKeyPEM: lookup.string("PUSH_APNS_PRIVATE_KEY_PEM", ""),
			APNsUseSandbox:    lookup.bool("PUSH_APNS_USE_SANDBOX", false),
		},
		Auth: AuthConfig{
			JWTIssuer:       lookup.string("JWT_ISSUER", "midemail"),
			JWTAudience:     lookup.string("JWT_AUDIENCE", "midemail-api"),
			JWTSecret:       lookup.string("JWT_SECRET", ""),
			AccessTokenTTL:  lookup.duration("JWT_ACCESS_TTL", 15*time.Minute),
			RefreshTokenTTL: lookup.duration("JWT_REFRESH_TTL", 720*time.Hour),
			GoogleClientID:  lookup.string("GOOGLE_CLIENT_ID", ""),
			GoogleSecret:    lookup.string("GOOGLE_CLIENT_SECRET", ""),
			GoogleRedirect:  lookup.string("GOOGLE_REDIRECT_URL", ""),
		},
	}

	if strings.TrimSpace(cfg.DatabaseURL) == "" {
		return Config{}, fmt.Errorf("DATABASE_URL is required")
	}
	if cfg.Worker.Concurrency < 1 {
		return Config{}, fmt.Errorf("WORKER_CONCURRENCY must be >= 1")
	}
	if cfg.Worker.MaxAttempts < 1 {
		return Config{}, fmt.Errorf("WORKER_MAX_ATTEMPTS must be >= 1")
	}
	if cfg.Worker.BaseRetryDelay <= 0 {
		return Config{}, fmt.Errorf("WORKER_BASE_RETRY_DELAY must be positive")
	}
	if cfg.Worker.MaxRetryDelay < cfg.Worker.BaseRetryDelay {
		return Config{}, fmt.Errorf("WORKER_MAX_RETRY_DELAY must be >= WORKER_BASE_RETRY_DELAY")
	}
	if cfg.SMTP.MaxMessageBytes < 1024 {
		return Config{}, fmt.Errorf("SMTP_MAX_MESSAGE_BYTES must be >= 1024")
	}
	if strings.TrimSpace(cfg.Auth.JWTSecret) == "" {
		return Config{}, fmt.Errorf("JWT_SECRET is required")
	}
	return cfg, nil
}

func newEnvLookup() (*envLookup, error) {
	filePath, err := resolveConfigPath()
	if err != nil {
		return nil, err
	}
	values := map[string]string{}
	if filePath != "" {
		parsed, err := parseEnvFile(filePath)
		if err != nil {
			return nil, fmt.Errorf("parse config file %s: %w", filePath, err)
		}
		values = parsed
	}
	return &envLookup{fileValues: values}, nil
}

func (e *envLookup) raw(key string) string {
	if v := strings.TrimSpace(os.Getenv(key)); v != "" {
		return v
	}
	return strings.TrimSpace(e.fileValues[key])
}

func (e *envLookup) string(key, fallback string) string {
	v := e.raw(key)
	if v == "" {
		return fallback
	}
	return v
}

func (e *envLookup) int(key string, fallback int) int {
	raw := e.raw(key)
	if raw == "" {
		return fallback
	}
	v, err := strconv.Atoi(raw)
	if err != nil {
		return fallback
	}
	return v
}

func (e *envLookup) duration(key string, fallback time.Duration) time.Duration {
	raw := strings.TrimSpace(e.raw(key))
	if raw == "" {
		return fallback
	}
	d, err := time.ParseDuration(raw)
	if err != nil {
		return fallback
	}
	return d
}

func (e *envLookup) bool(key string, fallback bool) bool {
	raw := strings.ToLower(strings.TrimSpace(e.raw(key)))
	if raw == "" {
		return fallback
	}
	switch raw {
	case "1", "true", "yes", "on":
		return true
	case "0", "false", "no", "off":
		return false
	default:
		return fallback
	}
}

func resolveConfigPath() (string, error) {
	if explicit := strings.TrimSpace(os.Getenv("MIDEMAIL_CONFIG_FILE")); explicit != "" {
		if _, err := os.Stat(explicit); err == nil {
			return explicit, nil
		}
		return "", nil
	}

	home, _ := os.UserHomeDir()
	candidates := []string{
		"midemail.env",
		".midemail.env",
		"config/midemail.env",
		"/etc/midemail/midemail.env",
		filepath.Join(home, ".config", "midemail", "midemail.env"),
	}
	for _, path := range candidates {
		if strings.TrimSpace(path) == "" {
			continue
		}
		if _, err := os.Stat(path); err == nil {
			return path, nil
		}
	}
	return "", nil
}

func parseEnvFile(path string) (map[string]string, error) {
	f, err := os.Open(path)
	if err != nil {
		return nil, err
	}
	defer f.Close()

	out := map[string]string{}
	scanner := bufio.NewScanner(f)
	for scanner.Scan() {
		line := strings.TrimSpace(scanner.Text())
		if line == "" || strings.HasPrefix(line, "#") {
			continue
		}
		key, val, ok := strings.Cut(line, "=")
		if !ok {
			continue
		}
		key = strings.TrimSpace(key)
		val = strings.TrimSpace(val)
		val = strings.Trim(val, "\"")
		out[key] = val
	}
	if err := scanner.Err(); err != nil {
		return nil, err
	}
	return out, nil
}

func hostnameFallback() string {
	h, err := os.Hostname()
	if err != nil || strings.TrimSpace(h) == "" {
		return "midemail-node"
	}
	return h
}
