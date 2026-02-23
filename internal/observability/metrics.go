package observability

import "sync/atomic"

type Metrics struct {
	Published  atomic.Int64
	Consumed   atomic.Int64
	Acked      atomic.Int64
	Retried    atomic.Int64
	Failed     atomic.Int64
	DLQd       atomic.Int64
	Reclaimed  atomic.Int64
	QueueDepth atomic.Int64
}
