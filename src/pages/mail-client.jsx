import { useEffect, useMemo, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { api } from '../lib/api'

function useMailData(folderName = 'INBOX') {
  const { accessToken } = useAuth()
  const [state, setState] = useState({
    loading: true,
    error: '',
    mailboxes: [],
    folders: [],
    messages: [],
    selectedMessage: null,
  })

  useEffect(() => {
    let mounted = true

    async function loadData() {
      try {
        const mailboxData = await api('/mail/mailboxes', { token: accessToken })
        const firstMailbox = mailboxData.mailboxes?.[0]
        if (!firstMailbox) {
          if (mounted) setState((prev) => ({ ...prev, loading: false }))
          return
        }

        const folderData = await api('/mail/folders', {
          token: accessToken,
          params: { mailbox_id: firstMailbox.id },
        })

        const activeFolder = folderData.folders.find((folder) => folder.name === folderName) || folderData.folders[0]
        if (!activeFolder) {
          if (mounted) {
            setState((prev) => ({
              ...prev,
              loading: false,
              mailboxes: mailboxData.mailboxes || [],
              folders: folderData.folders || [],
            }))
          }
          return
        }

        const messageData = await api('/mail/messages', {
          token: accessToken,
          params: { folder_id: activeFolder.id, limit: 50, offset: 0 },
        })

        let selectedMessage = null
        if (messageData.messages?.length) {
          const detail = await api(`/mail/messages/${messageData.messages[0].id}`, { token: accessToken })
          selectedMessage = detail.message
        }

        if (mounted) {
          setState({
            loading: false,
            error: '',
            mailboxes: mailboxData.mailboxes || [],
            folders: folderData.folders || [],
            messages: messageData.messages || [],
            selectedMessage,
          })
        }
      } catch (error) {
        if (mounted) {
          setState((prev) => ({ ...prev, loading: false, error: error.message }))
        }
      }
    }

    loadData()
    return () => {
      mounted = false
    }
  }, [accessToken, folderName])

  return state
}

function MessageView({ folder }) {
  const data = useMailData(folder)

  if (data.loading) return <section className="card"><p>Loading mailbox data...</p></section>
  if (data.error) return <section className="card"><p className="error-text">{data.error}</p></section>

  return (
    <div className="mail-layout">
      <div className="card">
        <h3>Folders</h3>
        <ul className="compact-list">
          {data.folders.map((item) => (
            <li key={item.id}>{item.name}</li>
          ))}
        </ul>
      </div>
      <div className="card">
        <h3>Messages ({data.messages.length})</h3>
        <ul className="compact-list">
          {data.messages.map((msg) => (
            <li key={msg.id}>
              <strong>{msg.subject || '(no subject)'}</strong>
              <span>{msg.from_email || 'Unknown sender'}</span>
            </li>
          ))}
        </ul>
      </div>
      <div className="card">
        <h3>Preview</h3>
        {data.selectedMessage ? (
          <>
            <p><strong>Subject:</strong> {data.selectedMessage.subject || '(no subject)'}</p>
            <p><strong>From:</strong> {data.selectedMessage.from_email || 'Unknown sender'}</p>
            <p>{data.selectedMessage.body_text || 'No plain text body available.'}</p>
          </>
        ) : (
          <p>No message selected.</p>
        )}
      </div>
    </div>
  )
}

function ComposeView() {
  const { accessToken } = useAuth()
  const [payload, setPayload] = useState({
    authMailbox: '',
    mailFrom: '',
    rcptTo: '',
    subject: '',
    body: '',
  })
  const [result, setResult] = useState('')
  const [error, setError] = useState('')

  const data = useMemo(() => (
    `Subject: ${payload.subject}\n\n${payload.body}`
  ), [payload.subject, payload.body])

  async function handleSubmit(event) {
    event.preventDefault()
    setResult('')
    setError('')
    try {
      await api('/v1/mail/send', {
        method: 'POST',
        token: accessToken,
        body: {
          auth_mailbox: payload.authMailbox,
          mail_from: payload.mailFrom,
          rcpt_to: payload.rcptTo.split(',').map((part) => part.trim()).filter(Boolean),
          data,
        },
      })
      setResult('Message queued successfully.')
    } catch (e) {
      setError(e.message)
    }
  }

  return (
    <section className="card">
      <h3>Compose</h3>
      <form onSubmit={handleSubmit} className="stack">
        <input className="text-input" placeholder="Auth mailbox (email)" value={payload.authMailbox} onChange={(e) => setPayload((prev) => ({ ...prev, authMailbox: e.target.value }))} required />
        <input className="text-input" placeholder="From (email)" value={payload.mailFrom} onChange={(e) => setPayload((prev) => ({ ...prev, mailFrom: e.target.value }))} required />
        <input className="text-input" placeholder="To (comma separated emails)" value={payload.rcptTo} onChange={(e) => setPayload((prev) => ({ ...prev, rcptTo: e.target.value }))} required />
        <input className="text-input" placeholder="Subject" value={payload.subject} onChange={(e) => setPayload((prev) => ({ ...prev, subject: e.target.value }))} required />
        <textarea className="text-input" rows="8" placeholder="Message body" value={payload.body} onChange={(e) => setPayload((prev) => ({ ...prev, body: e.target.value }))} required />
        <button type="submit" className="primary-btn">Send</button>
      </form>
      {result ? <p>{result}</p> : null}
      {error ? <p className="error-text">{error}</p> : null}
    </section>
  )
}

export function MailClientPage() {
  return (
    <Routes>
      <Route path="/" element={<MessageView folder="INBOX" />} />
      <Route path="sent" element={<MessageView folder="Sent" />} />
      <Route path="drafts" element={<MessageView folder="Drafts" />} />
      <Route path="compose" element={<ComposeView />} />
      <Route path="*" element={<Navigate to="/mail" replace />} />
    </Routes>
  )
}
