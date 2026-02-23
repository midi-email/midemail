package migrate

import (
	"os"
	"path/filepath"
	"testing"
)

func TestParseMigrationFilename(t *testing.T) {
	version, name, ok := parseMigrationFilename("20260223130001_init.sql")
	if !ok {
		t.Fatalf("expected filename to parse")
	}
	if version != 20260223130001 {
		t.Fatalf("unexpected version: %d", version)
	}
	if name != "init" {
		t.Fatalf("unexpected name: %s", name)
	}
}

func TestReadMigrationsSortsTimestampOrder(t *testing.T) {
	dir := t.TempDir()
	files := []string{
		"20260223130004_webhooks.sql",
		"20260223130002_tenants.sql",
		"20260223130003_jobs.sql",
	}
	for _, name := range files {
		if err := os.WriteFile(filepath.Join(dir, name), []byte("-- test\n"), 0o644); err != nil {
			t.Fatalf("write file: %v", err)
		}
	}

	got, err := readMigrations(dir)
	if err != nil {
		t.Fatalf("read migrations: %v", err)
	}
	if len(got) != 3 {
		t.Fatalf("expected 3 migrations, got %d", len(got))
	}
	if got[0].Version != 20260223130002 || got[2].Version != 20260223130004 {
		t.Fatalf("migrations not sorted by version: %+v", got)
	}
}
