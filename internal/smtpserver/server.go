package smtpserver

import (
	"bufio"
	"context"
	"crypto/tls"
	"encoding/base64"
	"fmt"
	"io"
	"log"
	"net"
	"strings"
	"time"
)

type Config struct {
	Addr              string
	Hostname          string
	MaxMessageBytes   int
	RequireAuth       bool
	AllowInsecureAuth bool
	TLSConfig         *tls.Config
}

type Message struct {
	RemoteAddr  string
	AuthMailbox string
	MailFrom    string
	RcptTo      []string
	Data        string
}

type Handler interface {
	Authenticate(ctx context.Context, username, password string) (mailbox string, err error)
	ValidateRecipient(ctx context.Context, recipient string) error
	HandleMessage(ctx context.Context, msg Message) error
}

type Server struct {
	cfg     Config
	handler Handler
	logger  *log.Logger
}

func New(cfg Config, handler Handler, logger *log.Logger) *Server {
	return &Server{cfg: cfg, handler: handler, logger: logger}
}

func (s *Server) ListenAndServe(ctx context.Context) error {
	ln, err := net.Listen("tcp", s.cfg.Addr)
	if err != nil {
		return err
	}
	defer ln.Close()
	s.logger.Printf("smtp server listening addr=%s", s.cfg.Addr)

	go func() {
		<-ctx.Done()
		_ = ln.Close()
	}()

	for {
		conn, err := ln.Accept()
		if err != nil {
			select {
			case <-ctx.Done():
				return nil
			default:
				s.logger.Printf("accept error: %v", err)
				continue
			}
		}
		go s.serveConn(ctx, conn)
	}
}

func (s *Server) serveConn(ctx context.Context, conn net.Conn) {
	defer conn.Close()
	_ = conn.SetDeadline(time.Now().Add(10 * time.Minute))

	br := bufio.NewReader(conn)
	bw := bufio.NewWriter(conn)
	writeLine(bw, "220 "+s.cfg.Hostname+" ESMTP ready")

	state := sessionState{
		br: br,
		bw: bw,
	}

	for {
		line, err := br.ReadString('\n')
		if err != nil {
			if err != io.EOF {
				s.logger.Printf("read command error: %v", err)
			}
			return
		}
		line = strings.TrimRight(line, "\r\n")
		if line == "" {
			writeLine(bw, "500 empty command")
			continue
		}

		cmd, arg := parseCommand(line)
		switch cmd {
		case "EHLO", "HELO":
			state.resetEnvelope()
			state.seenEHLO = true
			s.ehloResponse(bw, state.tlsOn)
		case "NOOP":
			writeLine(bw, "250 OK")
		case "RSET":
			state.resetEnvelope()
			writeLine(bw, "250 Reset state")
		case "QUIT":
			writeLine(bw, "221 Bye")
			return
		case "STARTTLS":
			if s.cfg.TLSConfig == nil {
				writeLine(bw, "454 TLS not available")
				continue
			}
			if state.tlsOn {
				writeLine(bw, "503 TLS already active")
				continue
			}
			writeLine(bw, "220 Ready to start TLS")
			tlsConn := tls.Server(conn, s.cfg.TLSConfig)
			if err := tlsConn.Handshake(); err != nil {
				s.logger.Printf("tls handshake error: %v", err)
				return
			}
			conn = tlsConn
			state.br = bufio.NewReader(conn)
			state.bw = bufio.NewWriter(conn)
			br = state.br
			bw = state.bw
			state.tlsOn = true
			state.seenEHLO = false
			state.resetEnvelope()
		case "AUTH":
			if !state.seenEHLO {
				writeLine(bw, "503 send EHLO first")
				continue
			}
			if err := s.handleAuth(ctx, &state, arg); err != nil {
				writeLine(bw, "535 authentication failed")
				continue
			}
			writeLine(bw, "235 authentication successful")
		case "MAIL":
			if !strings.HasPrefix(strings.ToUpper(arg), "FROM:") {
				writeLine(bw, "501 syntax: MAIL FROM:<address>")
				continue
			}
			if s.cfg.RequireAuth && state.authMailbox == "" {
				writeLine(bw, "530 authentication required")
				continue
			}
			addr := parsePathAddress(strings.TrimSpace(arg[5:]))
			if addr == "" {
				writeLine(bw, "501 invalid sender")
				continue
			}
			state.mailFrom = addr
			state.rcptTo = nil
			writeLine(bw, "250 sender ok")
		case "RCPT":
			if state.mailFrom == "" {
				writeLine(bw, "503 need MAIL FROM first")
				continue
			}
			if !strings.HasPrefix(strings.ToUpper(arg), "TO:") {
				writeLine(bw, "501 syntax: RCPT TO:<address>")
				continue
			}
			addr := parsePathAddress(strings.TrimSpace(arg[3:]))
			if addr == "" {
				writeLine(bw, "501 invalid recipient")
				continue
			}
			if err := s.handler.ValidateRecipient(ctx, addr); err != nil {
				writeLine(bw, "550 recipient rejected")
				continue
			}
			state.rcptTo = append(state.rcptTo, addr)
			writeLine(bw, "250 recipient ok")
		case "DATA":
			if state.mailFrom == "" || len(state.rcptTo) == 0 {
				writeLine(bw, "503 need MAIL FROM and RCPT TO first")
				continue
			}
			writeLine(bw, "354 end data with <CR><LF>.<CR><LF>")
			data, err := readData(br, s.cfg.MaxMessageBytes)
			if err != nil {
				writeLine(bw, "552 message too large or invalid")
				state.resetEnvelope()
				continue
			}
			msg := Message{
				RemoteAddr:  conn.RemoteAddr().String(),
				AuthMailbox: state.authMailbox,
				MailFrom:    state.mailFrom,
				RcptTo:      append([]string(nil), state.rcptTo...),
				Data:        data,
			}
			if err := s.handler.HandleMessage(ctx, msg); err != nil {
				writeLine(bw, "451 processing failed")
				state.resetEnvelope()
				continue
			}
			writeLine(bw, "250 queued")
			state.resetEnvelope()
		default:
			writeLine(bw, "500 command unrecognized")
		}
	}
}

func (s *Server) handleAuth(ctx context.Context, st *sessionState, arg string) error {
	parts := strings.Fields(arg)
	if len(parts) == 0 || strings.ToUpper(parts[0]) != "PLAIN" {
		return fmt.Errorf("only PLAIN auth is supported")
	}
	if !st.tlsOn && !s.cfg.AllowInsecureAuth {
		return fmt.Errorf("insecure auth not allowed")
	}

	var b64 string
	if len(parts) >= 2 {
		b64 = parts[1]
	} else {
		writeLine(st.bw, "334 ")
		line, err := st.br.ReadString('\n')
		if err != nil {
			return err
		}
		b64 = strings.TrimSpace(line)
	}

	raw, err := base64.StdEncoding.DecodeString(strings.TrimSpace(b64))
	if err != nil {
		return err
	}
	chunks := strings.Split(string(raw), "\x00")
	if len(chunks) < 3 {
		return fmt.Errorf("invalid auth payload")
	}
	username := chunks[1]
	password := chunks[2]
	mailbox, err := s.handler.Authenticate(ctx, username, password)
	if err != nil {
		return err
	}
	st.authMailbox = mailbox
	return nil
}

func (s *Server) ehloResponse(w *bufio.Writer, tlsOn bool) {
	features := []string{
		"250-" + s.cfg.Hostname,
		"250-PIPELINING",
		"250-8BITMIME",
		fmt.Sprintf("250-SIZE %d", s.cfg.MaxMessageBytes),
	}
	if s.cfg.TLSConfig != nil && !tlsOn {
		features = append(features, "250-STARTTLS")
	}
	if s.cfg.RequireAuth {
		features = append(features, "250-AUTH PLAIN")
	}
	features = append(features, "250 HELP")
	for _, line := range features {
		writeLine(w, line)
	}
}

type sessionState struct {
	br          *bufio.Reader
	bw          *bufio.Writer
	seenEHLO    bool
	tlsOn       bool
	authMailbox string
	mailFrom    string
	rcptTo      []string
}

func (s *sessionState) resetEnvelope() {
	s.mailFrom = ""
	s.rcptTo = nil
}

func parseCommand(line string) (string, string) {
	cmd, rest, found := strings.Cut(line, " ")
	if !found {
		return strings.ToUpper(strings.TrimSpace(line)), ""
	}
	return strings.ToUpper(strings.TrimSpace(cmd)), strings.TrimSpace(rest)
}

func parsePathAddress(v string) string {
	v = strings.TrimSpace(v)
	if strings.HasPrefix(v, "<") && strings.Contains(v, ">") {
		v = strings.TrimPrefix(v, "<")
		v = v[:strings.Index(v, ">")]
	}
	return strings.ToLower(strings.TrimSpace(v))
}

func writeLine(w *bufio.Writer, line string) {
	_, _ = w.WriteString(line + "\r\n")
	_ = w.Flush()
}

func readData(br *bufio.Reader, limit int) (string, error) {
	var b strings.Builder
	for {
		line, err := br.ReadString('\n')
		if err != nil {
			return "", err
		}
		if line == ".\r\n" || line == ".\n" {
			break
		}
		if strings.HasPrefix(line, "..") {
			line = line[1:]
		}
		b.WriteString(line)
		if b.Len() > limit {
			return "", fmt.Errorf("message too large")
		}
	}
	return b.String(), nil
}
