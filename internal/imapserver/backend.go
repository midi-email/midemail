package imapserver

import (
	"bytes"
	"context"
	"fmt"
	"io"
	"strings"
	"time"

	"github.com/emersion/go-imap"
	"github.com/emersion/go-imap/backend"

	"github.com/pc/midemail/internal/store"
)

type Backend struct {
	store *store.Store
}

func NewBackend(st *store.Store) *Backend {
	return &Backend{store: st}
}

func (b *Backend) Login(_ *imap.ConnInfo, username, password string) (backend.User, error) {
	mailboxID, emailAddress, err := b.store.AuthenticateIMAPMailbox(context.Background(), username, password)
	if err != nil {
		return nil, err
	}
	if err := b.store.EnsureDefaultFolders(context.Background(), mailboxID); err != nil {
		return nil, err
	}
	return &User{
		store:        b.store,
		mailboxID:    mailboxID,
		emailAddress: emailAddress,
	}, nil
}

type User struct {
	store        *store.Store
	mailboxID    string
	emailAddress string
}

func (u *User) Username() string {
	return u.emailAddress
}

func (u *User) ListMailboxes(_ bool) ([]backend.Mailbox, error) {
	folders, err := u.store.ListIMAPMailboxes(context.Background(), u.mailboxID)
	if err != nil {
		return nil, err
	}
	out := make([]backend.Mailbox, 0, len(folders))
	for _, f := range folders {
		out = append(out, &Mailbox{
			store:     u.store,
			mailboxID: u.mailboxID,
			folderID:  f.ID,
			name:      f.Name,
		})
	}
	return out, nil
}

func (u *User) GetMailbox(name string) (backend.Mailbox, error) {
	f, err := u.store.GetIMAPMailboxByName(context.Background(), u.mailboxID, name)
	if err != nil {
		return nil, err
	}
	return &Mailbox{
		store:     u.store,
		mailboxID: u.mailboxID,
		folderID:  f.ID,
		name:      f.Name,
	}, nil
}

func (u *User) CreateMailbox(string) error { return fmt.Errorf("not implemented") }
func (u *User) DeleteMailbox(string) error { return fmt.Errorf("not implemented") }
func (u *User) RenameMailbox(string, string) error {
	return fmt.Errorf("not implemented")
}
func (u *User) Logout() error { return nil }

type Mailbox struct {
	store     *store.Store
	mailboxID string
	folderID  string
	name      string
}

func (m *Mailbox) Name() string {
	return m.name
}

func (m *Mailbox) Info() (*imap.MailboxInfo, error) {
	return &imap.MailboxInfo{Name: m.name}, nil
}

func (m *Mailbox) Status(items []imap.StatusItem) (*imap.MailboxStatus, error) {
	msgs, err := m.store.ListIMAPMessages(context.Background(), m.folderID)
	if err != nil {
		return nil, err
	}
	status := imap.NewMailboxStatus(m.name, items)
	status.Messages = uint32(len(msgs))
	status.Unseen = unseenCount(msgs)
	status.UidNext = nextUID(msgs)
	status.UidValidity = 1
	return status, nil
}

func (m *Mailbox) SetSubscribed(bool) error { return nil }
func (m *Mailbox) Check() error             { return nil }

func (m *Mailbox) ListMessages(uid bool, seqSet *imap.SeqSet, items []imap.FetchItem, ch chan<- *imap.Message) error {
	defer close(ch)
	msgs, err := m.store.ListIMAPMessages(context.Background(), m.folderID)
	if err != nil {
		return err
	}

	for _, item := range msgs {
		var num uint32
		if uid {
			num = item.UID
		} else {
			num = item.Seq
		}
		if !seqSet.Contains(num) {
			continue
		}

		imsg := imap.NewMessage(item.Seq, items)
		imsg.Uid = item.UID
		imsg.Flags = item.Flags
		imsg.Envelope = &imap.Envelope{
			Date:    item.Date,
			Subject: item.Subject,
			From:    []*imap.Address{{MailboxName: mailboxPart(item.From), HostName: hostPart(item.From)}},
			To:      []*imap.Address{{MailboxName: mailboxPart(item.To), HostName: hostPart(item.To)}},
		}

		body := buildBody(item)
		imsg.Body = map[*imap.BodySectionName]imap.Literal{
			{}: literalFromString(body),
		}

		ch <- imsg
	}
	return nil
}

func (m *Mailbox) SearchMessages(uid bool, criteria *imap.SearchCriteria) ([]uint32, error) {
	msgs, err := m.store.ListIMAPMessages(context.Background(), m.folderID)
	if err != nil {
		return nil, err
	}
	out := []uint32{}
	for _, msg := range msgs {
		if len(criteria.WithFlags) > 0 && !hasFlags(msg.Flags, criteria.WithFlags) {
			continue
		}
		if len(criteria.WithoutFlags) > 0 && hasFlags(msg.Flags, criteria.WithoutFlags) {
			continue
		}
		if !criteria.Since.IsZero() && msg.Date.Before(criteria.Since) {
			continue
		}
		if len(criteria.Text) > 0 {
			blob := strings.ToLower(msg.Subject + " " + msg.BodyText + " " + msg.BodyHTML)
			match := true
			for _, needle := range criteria.Text {
				if !strings.Contains(blob, strings.ToLower(needle)) {
					match = false
					break
				}
			}
			if !match {
				continue
			}
		}
		if uid {
			out = append(out, msg.UID)
		} else {
			out = append(out, msg.Seq)
		}
	}
	return out, nil
}

func (m *Mailbox) CreateMessage(flags []string, date time.Time, body imap.Literal) error {
	raw, err := io.ReadAll(body)
	if err != nil {
		return err
	}
	_ = raw
	_ = flags
	_ = date
	return fmt.Errorf("append not implemented yet")
}

func (m *Mailbox) UpdateMessagesFlags(uid bool, seqSet *imap.SeqSet, _ imap.FlagsOp, flags []string) error {
	msgs, err := m.store.ListIMAPMessages(context.Background(), m.folderID)
	if err != nil {
		return err
	}
	ids := []string{}
	for _, msg := range msgs {
		var n uint32
		if uid {
			n = msg.UID
		} else {
			n = msg.Seq
		}
		if seqSet.Contains(n) {
			ids = append(ids, msg.ID)
		}
	}
	return m.store.UpdateIMAPFlags(context.Background(), ids, flags)
}

func (m *Mailbox) CopyMessages(bool, *imap.SeqSet, string) error {
	return fmt.Errorf("copy not implemented yet")
}

func (m *Mailbox) MoveMessages(bool, *imap.SeqSet, string) error {
	return fmt.Errorf("move not implemented yet")
}

func (m *Mailbox) Expunge() error {
	return m.store.ExpungeDeleted(context.Background(), m.folderID)
}

func literalFromString(v string) imap.Literal {
	return bytes.NewReader([]byte(v))
}

func buildBody(msg store.IMAPMessage) string {
	if msg.RawInline != "" {
		return msg.RawInline
	}
	if msg.BodyHTML != "" {
		return msg.BodyHTML
	}
	return msg.BodyText
}

func unseenCount(msgs []store.IMAPMessage) uint32 {
	var out uint32
	for _, msg := range msgs {
		if !containsString(msg.Flags, "\\Seen") {
			out++
		}
	}
	return out
}

func nextUID(msgs []store.IMAPMessage) uint32 {
	var max uint32 = 1
	for _, msg := range msgs {
		if msg.UID >= max {
			max = msg.UID + 1
		}
	}
	return max
}

func hasFlags(existing []string, expected []string) bool {
	for _, wanted := range expected {
		if !containsString(existing, wanted) {
			return false
		}
	}
	return true
}

func containsString(values []string, wanted string) bool {
	for _, v := range values {
		if strings.EqualFold(v, wanted) {
			return true
		}
	}
	return false
}

func mailboxPart(email string) string {
	parts := strings.Split(strings.TrimSpace(email), "@")
	if len(parts) != 2 {
		return strings.TrimSpace(email)
	}
	return parts[0]
}

func hostPart(email string) string {
	parts := strings.Split(strings.TrimSpace(email), "@")
	if len(parts) != 2 {
		return ""
	}
	return parts[1]
}
