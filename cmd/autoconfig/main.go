package main

import (
	"context"
	"encoding/json"
	"fmt"
	"log"
	"net/http"
	"strings"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/store"
)

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("load config: %v", err)
	}
	db, err := pgxpool.New(context.Background(), cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("connect db: %v", err)
	}
	defer db.Close()
	st := store.New(db)

	mux := http.NewServeMux()
	mux.HandleFunc("GET /autoconfig", func(w http.ResponseWriter, r *http.Request) {
		domain := strings.TrimSpace(r.URL.Query().Get("domain"))
		if domain == "" {
			http.Error(w, "domain required", http.StatusBadRequest)
			return
		}
		smtpHost, imapHost, ok, err := st.ResolveAutoconfigByDomain(r.Context(), domain)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		if !ok {
			http.Error(w, "domain not found", http.StatusNotFound)
			return
		}
		if smtpHost == "" {
			smtpHost = "smtp." + domain
		}
		if imapHost == "" {
			imapHost = "imap." + domain
		}

		w.Header().Set("Content-Type", "application/json")
		_ = json.NewEncoder(w).Encode(map[string]any{
			"domain": domain,
			"smtp": map[string]any{
				"host":     smtpHost,
				"port":     587,
				"security": "STARTTLS",
			},
			"imap": map[string]any{
				"host":     imapHost,
				"port":     993,
				"security": "SSL/TLS",
			},
		})
	})

	mux.HandleFunc("GET /autoconfig.xml", func(w http.ResponseWriter, r *http.Request) {
		domain := strings.TrimSpace(r.URL.Query().Get("domain"))
		if domain == "" {
			http.Error(w, "domain required", http.StatusBadRequest)
			return
		}
		smtpHost, imapHost, ok, err := st.ResolveAutoconfigByDomain(r.Context(), domain)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		if !ok {
			http.Error(w, "domain not found", http.StatusNotFound)
			return
		}
		if smtpHost == "" {
			smtpHost = "smtp." + domain
		}
		if imapHost == "" {
			imapHost = "imap." + domain
		}
		w.Header().Set("Content-Type", "application/xml")
		_, _ = fmt.Fprintf(w, `<?xml version="1.0" encoding="UTF-8"?>
<clientConfig version="1.1">
  <emailProvider id="%s">
    <domain>%s</domain>
    <incomingServer type="imap">
      <hostname>%s</hostname>
      <port>993</port>
      <socketType>SSL</socketType>
      <username>%%EMAILADDRESS%%</username>
      <authentication>password-cleartext</authentication>
    </incomingServer>
    <outgoingServer type="smtp">
      <hostname>%s</hostname>
      <port>587</port>
      <socketType>STARTTLS</socketType>
      <username>%%EMAILADDRESS%%</username>
      <authentication>password-cleartext</authentication>
    </outgoingServer>
  </emailProvider>
</clientConfig>`, domain, domain, imapHost, smtpHost)
	})

	mux.HandleFunc("/autodiscover/autodiscover.xml", func(w http.ResponseWriter, r *http.Request) {
		email := strings.TrimSpace(r.URL.Query().Get("emailaddress"))
		if email == "" {
			http.Error(w, "emailaddress required", http.StatusBadRequest)
			return
		}
		parts := strings.Split(email, "@")
		if len(parts) != 2 {
			http.Error(w, "invalid emailaddress", http.StatusBadRequest)
			return
		}
		domain := parts[1]
		smtpHost, imapHost, ok, err := st.ResolveAutoconfigByDomain(r.Context(), domain)
		if err != nil {
			http.Error(w, err.Error(), http.StatusInternalServerError)
			return
		}
		if !ok {
			http.Error(w, "domain not found", http.StatusNotFound)
			return
		}
		if smtpHost == "" {
			smtpHost = "smtp." + domain
		}
		if imapHost == "" {
			imapHost = "imap." + domain
		}

		w.Header().Set("Content-Type", "application/xml")
		_, _ = fmt.Fprintf(w, `<?xml version="1.0" encoding="UTF-8"?>
<Autodiscover xmlns="http://schemas.microsoft.com/exchange/autodiscover/responseschema/2006">
  <Response>
    <User>
      <DisplayName>%s</DisplayName>
      <EMailAddress>%s</EMailAddress>
    </User>
    <Account>
      <AccountType>email</AccountType>
      <Action>settings</Action>
      <Protocol>
        <Type>IMAP</Type>
        <Server>%s</Server>
        <Port>993</Port>
        <DomainRequired>off</DomainRequired>
        <LoginName>%s</LoginName>
        <SSL>on</SSL>
        <AuthRequired>on</AuthRequired>
      </Protocol>
      <Protocol>
        <Type>SMTP</Type>
        <Server>%s</Server>
        <Port>587</Port>
        <DomainRequired>off</DomainRequired>
        <LoginName>%s</LoginName>
        <TLS>on</TLS>
        <AuthRequired>on</AuthRequired>
      </Protocol>
    </Account>
  </Response>
</Autodiscover>`, email, email, imapHost, email, smtpHost, email)
	})

	mux.HandleFunc("/.well-known/caldav", func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, "/dav/", http.StatusMovedPermanently)
	})
	mux.HandleFunc("/.well-known/carddav", func(w http.ResponseWriter, r *http.Request) {
		http.Redirect(w, r, "/dav/", http.StatusMovedPermanently)
	})

	log.Printf("autoconfig listening on %s", cfg.HTTPAddr)
	if err := http.ListenAndServe(cfg.HTTPAddr, mux); err != nil {
		log.Fatalf("autoconfig failed: %v", err)
	}
}
