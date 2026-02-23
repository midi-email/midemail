package storage

import (
	"context"
	"fmt"
	"os"
	"path/filepath"
)

type LocalStore struct {
	rootPath string
	baseURL  string
}

func NewLocalStore(rootPath, baseURL string) *LocalStore {
	return &LocalStore{rootPath: rootPath, baseURL: baseURL}
}

func (s *LocalStore) Put(_ context.Context, key string, data []byte, _ string) (string, error) {
	path := filepath.Join(s.rootPath, filepath.Clean(key))
	if err := os.MkdirAll(filepath.Dir(path), 0o755); err != nil {
		return "", err
	}
	if err := os.WriteFile(path, data, 0o644); err != nil {
		return "", err
	}
	if s.baseURL != "" {
		return fmt.Sprintf("%s/%s", s.baseURL, key), nil
	}
	return key, nil
}

func (s *LocalStore) Get(_ context.Context, key string) ([]byte, error) {
	path := filepath.Join(s.rootPath, filepath.Clean(key))
	return os.ReadFile(path)
}

func (s *LocalStore) Delete(_ context.Context, key string) error {
	path := filepath.Join(s.rootPath, filepath.Clean(key))
	return os.Remove(path)
}
