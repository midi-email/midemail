package storage

import (
	"context"
	"fmt"
	"io"

	"github.com/Azure/azure-sdk-for-go/sdk/storage/azblob"

	"github.com/pc/midemail/internal/config"
)

type AzureBlobStore struct {
	client    *azblob.Client
	container string
}

func NewAzureBlobStore(cfg config.StorageConfig) (*AzureBlobStore, error) {
	if cfg.AzureConnectionString == "" {
		return nil, fmt.Errorf("AZURE_STORAGE_CONNECTION_STRING is required")
	}
	client, err := azblob.NewClientFromConnectionString(cfg.AzureConnectionString, nil)
	if err != nil {
		return nil, err
	}
	return &AzureBlobStore{
		client:    client,
		container: cfg.Container,
	}, nil
}

func (s *AzureBlobStore) Put(ctx context.Context, key string, data []byte, _ string) (string, error) {
	_, err := s.client.UploadBuffer(ctx, s.container, key, data, nil)
	if err != nil {
		return "", err
	}
	return key, nil
}

func (s *AzureBlobStore) Get(ctx context.Context, key string) ([]byte, error) {
	resp, err := s.client.DownloadStream(ctx, s.container, key, nil)
	if err != nil {
		return nil, err
	}
	reader := resp.NewRetryReader(ctx, nil)
	defer reader.Close()
	return io.ReadAll(reader)
}

func (s *AzureBlobStore) Delete(ctx context.Context, key string) error {
	_, err := s.client.DeleteBlob(ctx, s.container, key, nil)
	if err != nil {
		return err
	}
	return nil
}
