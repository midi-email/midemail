package jobs

type SMTPReceivePayload struct {
	RemoteAddr string   `json:"remote_addr"`
	MailFrom   string   `json:"mail_from"`
	RcptTo     []string `json:"rcpt_to"`
	Data       string   `json:"data"`
	ObjectKey  string   `json:"object_key,omitempty"`
}

type SMTPSendPayload struct {
	AuthMailbox string   `json:"auth_mailbox"`
	MailFrom    string   `json:"mail_from"`
	RcptTo      []string `json:"rcpt_to"`
	Data        string   `json:"data"`
	ObjectKey   string   `json:"object_key,omitempty"`
}

type IMAPPayload struct {
	MailboxID string `json:"mailbox_id"`
	Action    string `json:"action"`
}
