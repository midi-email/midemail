package migrate

import (
	"context"
	"errors"
	"fmt"
	"os"
	"path/filepath"
	"sort"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"
)

const advisoryLockKey int64 = 918337442911

type FileMigration struct {
	Version int64
	Name    string
	Path    string
}

type AppliedMigration struct {
	Version   int64
	Name      string
	AppliedAt time.Time
}

type Runner struct {
	db  *pgxpool.Pool
	dir string
}

func NewRunner(db *pgxpool.Pool, dir string) *Runner {
	return &Runner{db: db, dir: dir}
}

func (r *Runner) Status(ctx context.Context) ([]AppliedMigration, []FileMigration, error) {
	if err := r.ensureSchemaTable(ctx); err != nil {
		return nil, nil, err
	}
	files, err := readMigrations(r.dir)
	if err != nil {
		return nil, nil, err
	}
	applied, err := r.applied(ctx)
	if err != nil {
		return nil, nil, err
	}
	return applied, files, nil
}

func (r *Runner) CurrentVersion(ctx context.Context) (int64, error) {
	if err := r.ensureSchemaTable(ctx); err != nil {
		return 0, err
	}
	var v int64
	err := r.db.QueryRow(ctx, "SELECT COALESCE(MAX(version), 0) FROM schema_migrations").Scan(&v)
	return v, err
}

func (r *Runner) Up(ctx context.Context, steps int) error {
	if steps < 0 {
		steps = 0
	}
	return r.withLock(ctx, func(ctx context.Context) error {
		if err := r.ensureSchemaTable(ctx); err != nil {
			return err
		}
		files, err := readMigrations(r.dir)
		if err != nil {
			return err
		}
		applied, err := r.appliedMap(ctx)
		if err != nil {
			return err
		}

		toRun := make([]FileMigration, 0)
		for _, m := range files {
			if _, ok := applied[m.Version]; ok {
				continue
			}
			toRun = append(toRun, m)
			if steps > 0 && len(toRun) >= steps {
				break
			}
		}
		if len(toRun) == 0 {
			return nil
		}

		tx, err := r.db.BeginTx(ctx, pgx.TxOptions{})
		if err != nil {
			return err
		}
		defer tx.Rollback(ctx)

		for _, m := range toRun {
			if strings.TrimSpace(m.Path) == "" {
				return fmt.Errorf("missing migration path for version %d", m.Version)
			}
			sqlBytes, err := os.ReadFile(m.Path)
			if err != nil {
				return fmt.Errorf("read migration %d: %w", m.Version, err)
			}
			if _, err := tx.Exec(ctx, string(sqlBytes)); err != nil {
				return fmt.Errorf("run migration %d (%s): %w", m.Version, m.Name, err)
			}
			if _, err := tx.Exec(ctx,
				`INSERT INTO schema_migrations(version, name) VALUES ($1, $2)`,
				m.Version, m.Name,
			); err != nil {
				return fmt.Errorf("record migration %d: %w", m.Version, err)
			}
		}
		return tx.Commit(ctx)
	})
}

func (r *Runner) Create(name string) (string, error) {
	if strings.TrimSpace(name) == "" {
		return "", errors.New("migration name is required")
	}
	stamp := time.Now().UTC().Format("20060102150405")
	filename := fmt.Sprintf("%s_%s.sql", stamp, sanitizeName(name))
	path := filepath.Join(r.dir, filename)
	if err := os.WriteFile(path, []byte("-- Write forward-only migration\n"), 0o644); err != nil {
		return "", err
	}
	return path, nil
}

func (r *Runner) withLock(ctx context.Context, fn func(context.Context) error) error {
	if _, err := r.db.Exec(ctx, "SELECT pg_advisory_lock($1)", advisoryLockKey); err != nil {
		return fmt.Errorf("acquire advisory lock: %w", err)
	}
	defer r.db.Exec(context.Background(), "SELECT pg_advisory_unlock($1)", advisoryLockKey)
	return fn(ctx)
}

func (r *Runner) ensureSchemaTable(ctx context.Context) error {
	_, err := r.db.Exec(ctx, `
		CREATE TABLE IF NOT EXISTS schema_migrations (
			version BIGINT PRIMARY KEY,
			name TEXT NOT NULL,
			applied_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
		)
	`)
	if err != nil {
		return fmt.Errorf("ensure schema_migrations: %w", err)
	}
	return nil
}

func (r *Runner) applied(ctx context.Context) ([]AppliedMigration, error) {
	rows, err := r.db.Query(ctx, `SELECT version, name, applied_at FROM schema_migrations ORDER BY version ASC`)
	if err != nil {
		return nil, err
	}
	defer rows.Close()

	out := make([]AppliedMigration, 0)
	for rows.Next() {
		var m AppliedMigration
		if err := rows.Scan(&m.Version, &m.Name, &m.AppliedAt); err != nil {
			return nil, err
		}
		out = append(out, m)
	}
	return out, rows.Err()
}

func (r *Runner) appliedMap(ctx context.Context) (map[int64]AppliedMigration, error) {
	all, err := r.applied(ctx)
	if err != nil {
		return nil, err
	}
	out := make(map[int64]AppliedMigration, len(all))
	for _, m := range all {
		out[m.Version] = m
	}
	return out, nil
}

func readMigrations(dir string) ([]FileMigration, error) {
	entries, err := os.ReadDir(dir)
	if err != nil {
		return nil, err
	}
	migrations := make([]FileMigration, 0)

	for _, entry := range entries {
		if entry.IsDir() {
			continue
		}
		filename := entry.Name()
		version, name, ok := parseMigrationFilename(filename)
		if !ok {
			continue
		}
		migrations = append(migrations, FileMigration{
			Version: version,
			Name:    name,
			Path:    filepath.Join(dir, filename),
		})
	}

	sort.Slice(migrations, func(i, j int) bool { return migrations[i].Version < migrations[j].Version })
	return migrations, nil
}

func parseMigrationFilename(name string) (int64, string, bool) {
	if !strings.HasSuffix(name, ".sql") {
		return 0, "", false
	}
	parts := strings.SplitN(name, "_", 2)
	if len(parts) != 2 {
		return 0, "", false
	}
	version, err := strconv.ParseInt(parts[0], 10, 64)
	if err != nil {
		return 0, "", false
	}
	base := strings.TrimSuffix(parts[1], ".sql")
	return version, base, true
}

func sanitizeName(name string) string {
	clean := strings.ToLower(strings.TrimSpace(name))
	clean = strings.ReplaceAll(clean, " ", "_")
	clean = strings.ReplaceAll(clean, "-", "_")
	clean = strings.ReplaceAll(clean, ".", "_")
	if clean == "" {
		return "migration"
	}
	return clean
}
