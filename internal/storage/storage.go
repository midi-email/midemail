package storage

import (
	"context"
	"fmt"

	"github.com/pc/midemail/internal/config"
)

type ObjectStore interface {
	Put(ctx context.Context, key string, data []byte, contentType string) (string, error)
	Get(ctx context.Context, key string) ([]byte, error)
	Delete(ctx context.Context, key string) error
}

func NewObjectStore(cfg config.StorageConfig) (ObjectStore, error) {
	switch cfg.Provider {
	case "local":
		return NewLocalStore(cfg.LocalPath, cfg.BaseURL), nil
	case "s3", "s3-compatible", "minio", "r2":
		return NewS3Store(cfg)
	case "gcs":
		return NewGCSStore(cfg)
	case "azure":
		return NewAzureBlobStore(cfg)
	default:
		return nil, fmt.Errorf("unsupported storage provider: %s", cfg.Provider)
	}
}
