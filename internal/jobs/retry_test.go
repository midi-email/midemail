package jobs

import (
	"testing"
	"time"
)

func TestNextRetryDelayBounds(t *testing.T) {
	base := 2 * time.Second
	max := 30 * time.Second
	got := NextRetryDelay(6, base, max)
	if got < base {
		t.Fatalf("expected retry delay >= base, got %s", got)
	}
	if got > max+(max/5) {
		t.Fatalf("expected bounded delay, got %s", got)
	}
}
