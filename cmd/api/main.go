package main

import (
	"archive/zip"
	"bytes"
	"context"
	"database/sql"
	"encoding/json"
	"errors"
	"fmt"
	"io"
	"log"
	"net/http"
	"net/url"
	"strconv"
	"strings"
	"time"

	"github.com/jackc/pgx/v5/pgxpool"

	"github.com/pc/midemail/internal/auth"
	"github.com/pc/midemail/internal/config"
	"github.com/pc/midemail/internal/jobs"
	"github.com/pc/midemail/internal/push"
	"github.com/pc/midemail/internal/storage"
	"github.com/pc/midemail/internal/store"
)

type server struct {
	auth        *auth.Service
	store       *store.Store
	objectStore storage.ObjectStore
	push        *push.Service
}

func main() {
	cfg, err := config.Load()
	if err != nil {
		log.Fatalf("load config: %v", err)
	}
	ctx := context.Background()
	db, err := pgxpool.New(ctx, cfg.DatabaseURL)
	if err != nil {
		log.Fatalf("connect db: %v", err)
	}
	defer db.Close()

	st := store.New(db)
	authService := auth.NewService(st, auth.NewJWTManager(cfg.Auth), auth.NewGoogleAuth(cfg.Auth))
	objectStore, err := storage.NewObjectStore(cfg.Storage)
	if err != nil {
		log.Printf("storage disabled in api: %v", err)
	}
	s := &server{
		auth:        authService,
		store:       st,
		objectStore: objectStore,
		push:        push.NewService(cfg.Push, st),
	}

	mux := http.NewServeMux()
	mux.HandleFunc("GET /auth/google/url", s.googleLoginURL)
	mux.HandleFunc("GET /auth/google/callback", s.googleCallback)
	mux.HandleFunc("POST /auth/refresh", s.refresh)
	mux.HandleFunc("POST /orgs", s.createOrg)
	mux.HandleFunc("POST /orgs/invites", s.inviteMember)
	mux.HandleFunc("POST /orgs/invites/accept", s.acceptInvite)
	mux.HandleFunc("GET /admin/organizations", s.adminOrganizations)
	mux.HandleFunc("GET /admin/domains", s.adminDomains)
	mux.HandleFunc("GET /admin/mailboxes", s.adminMailboxes)
	mux.HandleFunc("GET /admin/members", s.adminMembers)
	mux.HandleFunc("GET /admin/invites", s.adminInvites)
	mux.HandleFunc("GET /admin/api-keys", s.adminAPIKeys)
	mux.HandleFunc("GET /admin/webhooks", s.adminWebhooks)
	mux.HandleFunc("GET /mail/mailboxes", s.mailMailboxes)
	mux.HandleFunc("GET /mail/folders", s.mailFolders)
	mux.HandleFunc("GET /mail/messages", s.mailMessages)
	mux.HandleFunc("GET /mail/messages/{messageID}", s.mailMessageByID)
	mux.HandleFunc("GET /domains/export", s.exportDomain)
	mux.HandleFunc("POST /domains/import", s.importDomain)
	mux.HandleFunc("POST /push/devices/register", s.registerPushDevice)
	mux.HandleFunc("POST /push/send", s.sendPushNotification)
	mux.HandleFunc("POST /orgs/api-keys", s.createOrgAPIKey)
	mux.HandleFunc("POST /v1/domains", s.apiCreateDomain)
	mux.HandleFunc("POST /v1/mailboxes", s.apiCreateMailbox)
	mux.HandleFunc("POST /v1/webhooks", s.apiCreateWebhook)
	mux.HandleFunc("POST /v1/mail/send", s.apiSendMail)
	mux.HandleFunc("POST /v1/mail/receive", s.apiReceiveMail)

	log.Printf("api listening on %s", cfg.HTTPAddr)
	if err := http.ListenAndServe(cfg.HTTPAddr, mux); err != nil {
		log.Fatalf("http server failed: %v", err)
	}
}

func (s *server) googleLoginURL(w http.ResponseWriter, r *http.Request) {
	state := r.URL.Query().Get("state")
	if strings.TrimSpace(state) == "" {
		state = time.Now().UTC().Format("20060102150405")
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"url":   s.auth.GoogleLoginURL(state),
		"state": state,
	})
}

func (s *server) googleCallback(w http.ResponseWriter, r *http.Request) {
	code := r.URL.Query().Get("code")
	if strings.TrimSpace(code) == "" {
		writeError(w, http.StatusBadRequest, "missing code")
		return
	}
	user, tokens, err := s.auth.LoginWithGoogleCode(r.Context(), code)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"user":   user,
		"tokens": tokens,
	})
}

func (s *server) refresh(w http.ResponseWriter, r *http.Request) {
	var req struct {
		RefreshToken string `json:"refresh_token"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	tokens, err := s.auth.Refresh(r.Context(), req.RefreshToken)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, tokens)
}

func (s *server) createOrg(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	var req struct {
		Slug string `json:"slug"`
		Name string `json:"name"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	orgID, err := s.auth.CreateOrganization(r.Context(), userID, req.Slug, req.Name)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{
		"organization_id": orgID,
	})
}

func (s *server) inviteMember(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	var req struct {
		OrganizationID string `json:"organization_id"`
		Email          string `json:"email"`
		Role           string `json:"role"`
		TTLHours       int    `json:"ttl_hours"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	ttl := time.Duration(req.TTLHours) * time.Hour
	invite, token, err := s.auth.InviteMember(r.Context(), req.OrganizationID, req.Email, req.Role, userID, ttl)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{
		"invite":       invite,
		"invite_token": token,
	})
}

func (s *server) acceptInvite(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	var req struct {
		InviteToken string `json:"invite_token"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	orgID, role, err := s.auth.AcceptInvite(r.Context(), req.InviteToken, userID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"organization_id": orgID,
		"role":            role,
	})
}

func (s *server) exportDomain(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	domain := strings.TrimSpace(r.URL.Query().Get("domain"))
	if domain == "" {
		writeError(w, http.StatusBadRequest, "domain is required")
		return
	}
	allowed, err := s.store.UserCanAccessDomain(r.Context(), userID, domain)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if !allowed {
		writeError(w, http.StatusForbidden, "domain access denied")
		return
	}

	snapshot, err := s.store.ExportDomainSnapshot(r.Context(), domain)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	filename := fmt.Sprintf("midemail_%s_export_%s.zip", sanitizeFileName(domain), time.Now().UTC().Format("20060102T150405Z"))
	w.Header().Set("Content-Type", "application/zip")
	w.Header().Set("Content-Disposition", fmt.Sprintf("attachment; filename=\"%s\"", filename))

	zw := zip.NewWriter(w)
	defer zw.Close()

	manifest := map[string]any{
		"format":      "midemail-domain-export-v1",
		"domain":      domain,
		"exported_at": time.Now().UTC().Format(time.RFC3339),
		"mailboxes":   len(snapshot.Mailboxes),
		"folders":     len(snapshot.Folders),
		"messages":    len(snapshot.Messages),
	}
	if err := writeZipJSON(zw, "manifest.json", manifest); err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}

	if err := writeZipJSON(zw, "mailboxes.json", snapshot.Mailboxes); err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if err := writeZipJSON(zw, "folders.json", snapshot.Folders); err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}
	if err := writeZipJSON(zw, "messages.json", snapshot.Messages); err != nil {
		writeError(w, http.StatusInternalServerError, err.Error())
		return
	}

	for _, msg := range snapshot.Messages {
		if msg.RawInline != "" {
			if err := writeZipBytes(zw, "messages/"+msg.ID+".eml", []byte(msg.RawInline)); err != nil {
				writeError(w, http.StatusInternalServerError, err.Error())
				return
			}
			continue
		}
		if msg.RawStorageKey != "" && s.objectStore != nil {
			data, err := s.objectStore.Get(r.Context(), msg.RawStorageKey)
			if err != nil {
				continue
			}
			if err := writeZipBytes(zw, storageObjectArchivePath(msg.RawStorageKey), data); err != nil {
				writeError(w, http.StatusInternalServerError, err.Error())
				return
			}
		}
	}
}

func (s *server) importDomain(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	domain := strings.TrimSpace(r.URL.Query().Get("domain"))
	if domain == "" {
		writeError(w, http.StatusBadRequest, "domain is required")
		return
	}
	allowed, err := s.store.UserCanAccessDomain(r.Context(), userID, domain)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if !allowed {
		writeError(w, http.StatusForbidden, "domain access denied")
		return
	}

	if err := r.ParseMultipartForm(256 << 20); err != nil {
		writeError(w, http.StatusBadRequest, "failed to parse multipart form")
		return
	}
	file, _, err := r.FormFile("archive")
	if err != nil {
		writeError(w, http.StatusBadRequest, "archive file is required (field: archive)")
		return
	}
	defer file.Close()

	data, err := io.ReadAll(file)
	if err != nil {
		writeError(w, http.StatusBadRequest, "failed to read archive")
		return
	}

	zr, err := zip.NewReader(bytes.NewReader(data), int64(len(data)))
	if err != nil {
		writeError(w, http.StatusBadRequest, "invalid zip archive")
		return
	}

	var (
		mailboxes []store.DomainMailbox
		folders   []store.DomainFolder
		messages  []store.DomainMessage
		files     = map[string][]byte{}
	)

	for _, f := range zr.File {
		rc, err := f.Open()
		if err != nil {
			writeError(w, http.StatusBadRequest, "failed to open zip entry")
			return
		}
		body, readErr := io.ReadAll(rc)
		rc.Close()
		if readErr != nil {
			writeError(w, http.StatusBadRequest, "failed to read zip entry")
			return
		}

		switch f.Name {
		case "mailboxes.json":
			if err := json.Unmarshal(body, &mailboxes); err != nil {
				writeError(w, http.StatusBadRequest, "invalid mailboxes.json")
				return
			}
		case "folders.json":
			if err := json.Unmarshal(body, &folders); err != nil {
				writeError(w, http.StatusBadRequest, "invalid folders.json")
				return
			}
		case "messages.json":
			if err := json.Unmarshal(body, &messages); err != nil {
				writeError(w, http.StatusBadRequest, "invalid messages.json")
				return
			}
		default:
			files[f.Name] = body
		}
	}

	snapshot := store.DomainSnapshot{
		DomainName: domain,
		Mailboxes:  mailboxes,
		Folders:    folders,
		Messages:   messages,
	}

	for i := range snapshot.Messages {
		msg := &snapshot.Messages[i]
		if msg.RawInline == "" {
			if b, ok := files["messages/"+msg.ID+".eml"]; ok {
				msg.RawInline = string(b)
			}
		}
		if msg.RawStorageKey != "" && s.objectStore != nil {
			if b, ok := files[storageObjectArchivePath(msg.RawStorageKey)]; ok {
				if _, err := s.objectStore.Put(r.Context(), msg.RawStorageKey, b, "message/rfc822"); err == nil {
					msg.RawInline = ""
				}
			}
		}
	}

	if err := s.store.ImportDomainSnapshot(r.Context(), domain, snapshot); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}

	writeJSON(w, http.StatusOK, map[string]any{
		"status":    "imported",
		"domain":    domain,
		"mailboxes": len(snapshot.Mailboxes),
		"folders":   len(snapshot.Folders),
		"messages":  len(snapshot.Messages),
	})
}

func (s *server) registerPushDevice(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}

	var req struct {
		Platform    string `json:"platform"`
		DeviceToken string `json:"device_token"`
		AppID       string `json:"app_id"`
		Environment string `json:"environment"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	id, err := s.push.RegisterDevice(r.Context(), userID, strings.ToLower(strings.TrimSpace(req.Platform)), strings.TrimSpace(req.DeviceToken), strings.TrimSpace(req.AppID), strings.TrimSpace(req.Environment))
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{
		"device_id": id,
		"status":    "registered",
	})
}

func (s *server) sendPushNotification(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}

	var req struct {
		OrganizationID string         `json:"organization_id"`
		UserID         string         `json:"user_id"`
		Title          string         `json:"title"`
		Body           string         `json:"body"`
		Data           map[string]any `json:"data"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	targetUserID := strings.TrimSpace(req.UserID)
	if targetUserID == "" {
		targetUserID = userID
	}
	notificationID, sent, err := s.push.SendToUser(r.Context(), strings.TrimSpace(req.OrganizationID), targetUserID, strings.TrimSpace(req.Title), strings.TrimSpace(req.Body), req.Data)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"notification_id": notificationID,
		"sent_count":      sent,
		"user_id":         targetUserID,
	})
}

func (s *server) createOrgAPIKey(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	var req struct {
		OrganizationID string    `json:"organization_id"`
		Label          string    `json:"label"`
		Scopes         []string  `json:"scopes"`
		ExpiresAt      time.Time `json:"expires_at"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	isMember, err := s.store.IsOrganizationMember(r.Context(), strings.TrimSpace(req.OrganizationID), userID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	if !isMember {
		writeError(w, http.StatusForbidden, "user is not a member of the organization")
		return
	}
	var exp *time.Time
	if !req.ExpiresAt.IsZero() {
		exp = &req.ExpiresAt
	}
	keyID, apiKey, err := s.store.CreateOrganizationAPIKey(r.Context(), strings.TrimSpace(req.OrganizationID), strings.TrimSpace(req.Label), req.Scopes, exp)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{
		"key_id":  keyID,
		"api_key": apiKey,
		"scopes":  req.Scopes,
	})
}

func (s *server) adminOrganizations(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	orgs, err := s.store.ListUserOrganizations(r.Context(), userID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"organizations": orgs})
}

func (s *server) adminDomains(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	orgID, err := s.store.ResolveOrganizationForUser(r.Context(), userID, strings.TrimSpace(r.URL.Query().Get("organization_id")))
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	items, err := s.store.ListDomainsByOrganization(r.Context(), orgID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"domains": items})
}

func (s *server) adminMailboxes(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	orgID, err := s.store.ResolveOrganizationForUser(r.Context(), userID, strings.TrimSpace(r.URL.Query().Get("organization_id")))
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	items, err := s.store.ListMailboxesByOrganization(r.Context(), orgID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"mailboxes": items})
}

func (s *server) adminMembers(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	orgID, err := s.store.ResolveOrganizationForUser(r.Context(), userID, strings.TrimSpace(r.URL.Query().Get("organization_id")))
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	items, err := s.store.ListMembersByOrganization(r.Context(), orgID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"members": items})
}

func (s *server) adminInvites(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	orgID, err := s.store.ResolveOrganizationForUser(r.Context(), userID, strings.TrimSpace(r.URL.Query().Get("organization_id")))
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	items, err := s.store.ListInvitesByOrganization(r.Context(), orgID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"invites": items})
}

func (s *server) adminAPIKeys(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	orgID, err := s.store.ResolveOrganizationForUser(r.Context(), userID, strings.TrimSpace(r.URL.Query().Get("organization_id")))
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	items, err := s.store.ListOrganizationAPIKeys(r.Context(), orgID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"api_keys": items})
}

func (s *server) adminWebhooks(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	orgID, err := s.store.ResolveOrganizationForUser(r.Context(), userID, strings.TrimSpace(r.URL.Query().Get("organization_id")))
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	items, err := s.store.ListOrganizationWebhooks(r.Context(), orgID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"webhooks": items})
}

func (s *server) mailMailboxes(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	orgID, err := s.store.ResolveOrganizationForUser(r.Context(), userID, strings.TrimSpace(r.URL.Query().Get("organization_id")))
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	items, err := s.store.ListMailboxesForUser(r.Context(), userID, orgID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"mailboxes": items})
}

func (s *server) mailFolders(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	mailboxID := strings.TrimSpace(r.URL.Query().Get("mailbox_id"))
	if mailboxID == "" {
		writeError(w, http.StatusBadRequest, "mailbox_id is required")
		return
	}
	items, err := s.store.ListFoldersForMailboxByUser(r.Context(), userID, mailboxID)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"folders": items})
}

func (s *server) mailMessages(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	folderID := strings.TrimSpace(r.URL.Query().Get("folder_id"))
	if folderID == "" {
		writeError(w, http.StatusBadRequest, "folder_id is required")
		return
	}
	limit := parseIntDefault(r.URL.Query().Get("limit"), 50)
	offset := parseIntDefault(r.URL.Query().Get("offset"), 0)
	if limit < 1 || limit > 200 {
		limit = 50
	}
	if offset < 0 {
		offset = 0
	}
	items, err := s.store.ListMessagesForFolderByUser(r.Context(), userID, folderID, limit, offset)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{
		"messages": items,
		"limit":    limit,
		"offset":   offset,
	})
}

func (s *server) mailMessageByID(w http.ResponseWriter, r *http.Request) {
	userID, err := s.requireAuth(r)
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	messageID := strings.TrimSpace(r.PathValue("messageID"))
	if messageID == "" {
		writeError(w, http.StatusBadRequest, "message id is required")
		return
	}
	msg, err := s.store.GetMessageByIDForUser(r.Context(), userID, messageID)
	if err != nil {
		if errors.Is(err, sql.ErrNoRows) {
			writeError(w, http.StatusNotFound, "message not found")
			return
		}
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusOK, map[string]any{"message": msg})
}

func (s *server) apiCreateDomain(w http.ResponseWriter, r *http.Request) {
	principal, err := s.requireAPIKeyWithScopes(r, "domains:write", "admin:*")
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	var req struct {
		DomainName string `json:"domain_name"`
		SMTPHost   string `json:"smtp_host"`
		IMAPHost   string `json:"imap_host"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	id, err := s.store.CreateMailDomain(r.Context(), principal.OrganizationID, req.DomainName, req.SMTPHost, req.IMAPHost)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"domain_id": id})
}

func (s *server) apiCreateMailbox(w http.ResponseWriter, r *http.Request) {
	principal, err := s.requireAPIKeyWithScopes(r, "mailboxes:write", "admin:*")
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	var req struct {
		DomainName  string `json:"domain_name"`
		LocalPart   string `json:"local_part"`
		DisplayName string `json:"display_name"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	id, err := s.store.CreateMailbox(r.Context(), principal.OrganizationID, req.DomainName, req.LocalPart, req.DisplayName)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, map[string]any{"mailbox_id": id})
}

func (s *server) apiCreateWebhook(w http.ResponseWriter, r *http.Request) {
	principal, err := s.requireAPIKeyWithScopes(r, "webhooks:write", "admin:*")
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	var req struct {
		URL          string   `json:"url"`
		EventFilters []string `json:"event_filters"`
	}
	if err := json.NewDecoder(r.Body).Decode(&req); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	webhook, err := s.store.CreateOrganizationWebhook(r.Context(), principal.OrganizationID, strings.TrimSpace(req.URL), req.EventFilters)
	if err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusCreated, webhook)
}

func (s *server) apiSendMail(w http.ResponseWriter, r *http.Request) {
	principal, err := s.requireAPIKeyWithScopes(r, "mail.send", "admin:*")
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	var payload jobs.SMTPSendPayload
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	if payload.MailFrom == "" || len(payload.RcptTo) == 0 || (payload.Data == "" && payload.ObjectKey == "") {
		writeError(w, http.StatusBadRequest, "mail_from, rcpt_to and data/object_key are required")
		return
	}
	if err := s.store.EnqueueAPISendMail(r.Context(), principal.OrganizationID, payload); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusAccepted, map[string]any{"status": "queued", "stream": "jobs.send"})
}

func (s *server) apiReceiveMail(w http.ResponseWriter, r *http.Request) {
	principal, err := s.requireAPIKeyWithScopes(r, "mail.receive", "admin:*")
	if err != nil {
		writeError(w, http.StatusUnauthorized, err.Error())
		return
	}
	var payload jobs.SMTPReceivePayload
	if err := json.NewDecoder(r.Body).Decode(&payload); err != nil {
		writeError(w, http.StatusBadRequest, "invalid json")
		return
	}
	if payload.MailFrom == "" || len(payload.RcptTo) == 0 || (payload.Data == "" && payload.ObjectKey == "") {
		writeError(w, http.StatusBadRequest, "mail_from, rcpt_to and data/object_key are required")
		return
	}
	if err := s.store.EnqueueAPIReceiveMail(r.Context(), principal.OrganizationID, payload); err != nil {
		writeError(w, http.StatusBadRequest, err.Error())
		return
	}
	writeJSON(w, http.StatusAccepted, map[string]any{"status": "queued", "stream": "jobs.receive"})
}

func (s *server) requireAuth(r *http.Request) (string, error) {
	authz := r.Header.Get("Authorization")
	if !strings.HasPrefix(authz, "Bearer ") {
		return "", errors.New("missing bearer token")
	}
	token := strings.TrimPrefix(authz, "Bearer ")
	claims, err := s.auth.Authenticate(token)
	if err != nil {
		return "", err
	}
	return claims.UserID, nil
}

func (s *server) requireAPIKeyWithScopes(r *http.Request, needed ...string) (store.APIKeyPrincipal, error) {
	apiKey := strings.TrimSpace(r.Header.Get("X-API-Key"))
	if apiKey == "" {
		authz := strings.TrimSpace(r.Header.Get("Authorization"))
		if len(authz) > len("ApiKey ") && strings.EqualFold(authz[:len("ApiKey ")], "ApiKey ") {
			apiKey = strings.TrimSpace(authz[len("ApiKey "):])
		}
	}
	if apiKey == "" {
		return store.APIKeyPrincipal{}, errors.New("missing api key")
	}
	principal, err := s.store.AuthenticateOrganizationAPIKey(r.Context(), apiKey)
	if err != nil {
		return store.APIKeyPrincipal{}, err
	}
	for _, n := range needed {
		if hasScope(principal.Scopes, n) {
			return principal, nil
		}
	}
	return store.APIKeyPrincipal{}, errors.New("insufficient api key scope")
}

func writeJSON(w http.ResponseWriter, status int, payload any) {
	w.Header().Set("Content-Type", "application/json")
	w.WriteHeader(status)
	_ = json.NewEncoder(w).Encode(payload)
}

func writeError(w http.ResponseWriter, status int, msg string) {
	writeJSON(w, status, map[string]string{"error": msg})
}

func writeZipJSON(zw *zip.Writer, name string, v any) error {
	b, err := json.MarshalIndent(v, "", "  ")
	if err != nil {
		return err
	}
	return writeZipBytes(zw, name, b)
}

func writeZipBytes(zw *zip.Writer, name string, b []byte) error {
	w, err := zw.Create(name)
	if err != nil {
		return err
	}
	_, err = w.Write(b)
	return err
}

func storageObjectArchivePath(key string) string {
	return "objects/" + url.PathEscape(key)
}

func sanitizeFileName(v string) string {
	v = strings.TrimSpace(strings.ToLower(v))
	v = strings.ReplaceAll(v, " ", "_")
	v = strings.ReplaceAll(v, "/", "_")
	return v
}

func hasScope(scopes []string, needed string) bool {
	needed = strings.ToLower(strings.TrimSpace(needed))
	for _, s := range scopes {
		scope := strings.ToLower(strings.TrimSpace(s))
		if scope == "*" || scope == needed {
			return true
		}
		if strings.HasSuffix(scope, "*") && strings.HasPrefix(needed, strings.TrimSuffix(scope, "*")) {
			return true
		}
	}
	return false
}

func parseIntDefault(v string, fallback int) int {
	n, err := strconv.Atoi(strings.TrimSpace(v))
	if err != nil {
		return fallback
	}
	return n
}
