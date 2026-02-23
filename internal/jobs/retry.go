package jobs

import (
	"math"
	"time"
)

func NextRetryDelay(attempt int, baseDelay, maxDelay time.Duration) time.Duration {
	if attempt < 1 {
		attempt = 1
	}
	multiplier := math.Pow(2, float64(attempt-1))
	delay := time.Duration(float64(baseDelay) * multiplier)
	if delay > maxDelay {
		delay = maxDelay
	}

	jitterMax := delay / 5
	if jitterMax <= 0 {
		return delay
	}
	jitter := time.Duration(time.Now().UnixNano() % int64(jitterMax))
	return delay + jitter
}
