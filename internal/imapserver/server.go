package imapserver

import (
	"log"

	"github.com/emersion/go-imap/server"
)

func New(addr string, allowInsecure bool, backend *Backend, logger *log.Logger) *server.Server {
	srv := server.New(backend)
	srv.Addr = addr
	srv.AllowInsecureAuth = allowInsecure
	srv.ErrorLog = logger
	return srv
}
