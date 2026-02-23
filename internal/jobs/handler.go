package jobs

import "context"

type Handler interface {
	Handle(context.Context, Envelope) error
}

type HandlerFunc func(context.Context, Envelope) error

func (f HandlerFunc) Handle(ctx context.Context, env Envelope) error {
	return f(ctx, env)
}
