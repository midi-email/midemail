import { useState, useEffect, useRef, useCallback } from 'react'
import { useAuth } from '../../context/auth-context'
import { useLayout } from '../../context/layout-context'
import { api } from '../../lib/api'
import {
  Send,
  ChevronDown,
  Plus,
  Loader2,
  Sparkles,
  Bot,
  User as UserIcon,
  AtSign,
  X,
  MessageSquare,
  ImagePlus,
  Wrench,
  CheckCircle2,
  ChevronUp,
  Cpu,
} from 'lucide-react'

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const WS_URL = API_URL.replace(/^http/, 'ws')

// ── Simple markdown renderer ──
function Markdown({ text }) {
  if (!text) return null

  const blocks = []
  const lines = text.split('\n')
  let i = 0

  while (i < lines.length) {
    // Code block
    if (lines[i].startsWith('```')) {
      const lang = lines[i].slice(3).trim()
      const codeLines = []
      i++
      while (i < lines.length && !lines[i].startsWith('```')) {
        codeLines.push(lines[i])
        i++
      }
      i++ // skip closing ```
      blocks.push(
        <pre key={blocks.length} className="my-2 overflow-x-auto rounded-lg bg-black/30 p-3 text-xs">
          <code className="text-slate-300">{codeLines.join('\n')}</code>
        </pre>
      )
      continue
    }

    // Regular line
    if (lines[i].trim() === '') {
      i++
      continue
    }

    const line = lines[i]
    blocks.push(
      <p key={blocks.length} className="mb-1.5 last:mb-0">
        {renderInline(line)}
      </p>
    )
    i++
  }

  return <div className="text-sm text-slate-300 leading-relaxed">{blocks}</div>
}

function renderInline(text) {
  const parts = []
  const regex = /(`[^`]+`|\*\*[^*]+\*\*|\*[^*]+\*)/g
  let lastIndex = 0
  let match

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index))
    }
    const m = match[0]
    if (m.startsWith('`')) {
      parts.push(
        <code key={match.index} className="rounded bg-white/10 px-1 py-0.5 text-xs font-mono text-blue-300">
          {m.slice(1, -1)}
        </code>
      )
    } else if (m.startsWith('**')) {
      parts.push(<strong key={match.index} className="font-semibold text-white">{m.slice(2, -2)}</strong>)
    } else if (m.startsWith('*')) {
      parts.push(<em key={match.index}>{m.slice(1, -1)}</em>)
    }
    lastIndex = match.index + m.length
  }
  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex))
  }
  return parts
}

// ── Message bubble ──
function MessageBubble({ role, content, attachments, isStreaming }) {
  const isUser = role === 'user'
  return (
    <div className={`flex gap-2.5 ${isUser ? 'flex-row-reverse' : ''}`}>
      <div className={`mt-1 flex h-7 w-7 shrink-0 items-center justify-center rounded-lg ${
        isUser ? 'bg-blue-600/20 text-blue-400' : 'bg-violet-600/20 text-violet-400'
      }`}>
        {isUser ? <UserIcon className="h-3.5 w-3.5" /> : <Bot className="h-3.5 w-3.5" />}
      </div>
      <div className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 ${
        isUser
          ? 'bg-blue-600 text-white'
          : 'bg-white/[0.06] border border-white/5'
      }`}>
        {attachments?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {attachments.map((a, i) => (
              <img
                key={i}
                src={a.url || a.preview}
                alt={a.filename}
                className="h-20 w-20 rounded-lg object-cover border border-white/10"
              />
            ))}
          </div>
        )}
        {isUser ? (
          <p className="text-sm">{content}</p>
        ) : (
          <Markdown text={content} />
        )}
        {isStreaming && (
          <span className="inline-block mt-1 h-4 w-1 animate-pulse rounded-full bg-violet-400" />
        )}
      </div>
    </div>
  )
}

// ── Thinking indicator ──
function ThinkingIndicator({ text }) {
  return (
    <div className="flex items-center gap-2.5">
      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-violet-600/20 text-violet-400">
        <Sparkles className="h-3.5 w-3.5 animate-pulse" />
      </div>
      <div className="rounded-2xl bg-white/[0.04] border border-white/5 px-3.5 py-2.5">
        <p className="text-xs text-slate-400 italic">{text || 'Thinking...'}</p>
      </div>
    </div>
  )
}

// ── Tool call bubble ──
function ToolCallBubble({ name, args, result, status }) {
  const [expanded, setExpanded] = useState(false)

  let argsObj = null
  try { argsObj = JSON.parse(args || '{}') } catch {}
  const hasArgs = argsObj && Object.keys(argsObj).length > 0

  const resultText = result
    ? (typeof result === 'string' ? result : JSON.stringify(result, null, 2))
    : null

  return (
    <div className="flex gap-2.5">
      <div className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md bg-amber-500/10 text-amber-400">
        <Wrench className="h-3 w-3" />
      </div>
      <div className="flex-1 min-w-0 rounded-xl border border-white/5 bg-white/[0.03] px-3 py-2">
        <button
          onClick={() => setExpanded((e) => !e)}
          className="flex w-full items-center gap-2 text-xs text-left"
        >
          <span className="font-mono text-amber-400/90 font-medium">{name}</span>
          <span className="flex-1" />
          {status === 'running' ? (
            <Loader2 className="h-3 w-3 animate-spin text-amber-400/70" />
          ) : (
            <CheckCircle2 className="h-3 w-3 text-emerald-400/70" />
          )}
          <ChevronDown className={`h-3 w-3 text-slate-500 transition-transform ${expanded ? 'rotate-180' : ''}`} />
        </button>

        {expanded && (
          <div className="mt-2 space-y-2">
            {hasArgs && (
              <div>
                <p className="text-[10px] uppercase tracking-wide text-slate-500 mb-1">Arguments</p>
                <pre className="text-[10px] text-slate-400 bg-black/30 rounded-lg p-2 overflow-x-auto max-h-24 whitespace-pre-wrap break-all">
                  {JSON.stringify(argsObj, null, 2)}
                </pre>
              </div>
            )}
            {resultText && (
              <div>
                <p className="text-[10px] uppercase tracking-wide text-slate-500 mb-1">Result</p>
                <pre className="text-[10px] text-slate-400 bg-black/30 rounded-lg p-2 overflow-x-auto max-h-32 whitespace-pre-wrap break-all">
                  {resultText.length > 800 ? resultText.slice(0, 800) + '\n…' : resultText}
                </pre>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

// ── @ Mention dropdown ──
function MentionDropdown({ query, mediaFiles, onSelect, position }) {
  const filtered = mediaFiles.filter((f) =>
    f.filename.toLowerCase().includes(query.toLowerCase())
  )

  if (filtered.length === 0) return null

  return (
    <div
      className="absolute bottom-full left-0 mb-1 w-72 max-h-48 overflow-y-auto rounded-xl border border-white/10 bg-slate-900 shadow-2xl z-10"
    >
      <div className="p-1">
        {filtered.slice(0, 10).map((file) => (
          <button
            key={file.id}
            onClick={() => onSelect(file)}
            className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-left transition hover:bg-white/5"
          >
            <AtSign className="h-3.5 w-3.5 text-blue-400 shrink-0" />
            <div className="min-w-0">
              <p className="text-slate-300 truncate">{file.filename}</p>
              {file.cdn_url && (
                <p className="text-[11px] text-slate-500 truncate">{file.cdn_url}</p>
              )}
            </div>
          </button>
        ))}
      </div>
    </div>
  )
}

// ── Main Chat Drawer ──
// siteId and site are optional — when omitted, chat works as a general assistant
export default function ChatDrawer({ siteId, site, onCodeUpdate }) {
  const { user, session } = useAuth()
  const { chatInitialMessage, setChatInitialMessage } = useLayout()

  // State
  const [conversations, setConversations] = useState([])
  const [activeConvo, setActiveConvo] = useState(null)
  const [messages, setMessages] = useState([])
  const [input, setInput] = useState('')
  const [sending, setSending] = useState(false)
  const [thinking, setThinking] = useState(null)
  const [streamingContent, setStreamingContent] = useState('')
  const [showConvoDropdown, setShowConvoDropdown] = useState(false)
  const [mediaFiles, setMediaFiles] = useState([])
  const [showMention, setShowMention] = useState(false)
  const [mentionQuery, setMentionQuery] = useState('')
  const [wsConnected, setWsConnected] = useState(false)
  const [pendingFiles, setPendingFiles] = useState([])
  // Model selection
  const [models, setModels] = useState([])
  const [selectedModel, setSelectedModel] = useState(null)
  const [showModelPicker, setShowModelPicker] = useState(false)

  const wsRef = useRef(null)
  const messagesEndRef = useRef(null)
  const inputRef = useRef(null)
  const convoDropdownRef = useRef(null)
  const fileInputRef = useRef(null)
  const modelPickerRef = useRef(null)

  const sessionKey = siteId ? `wc_chat_${siteId}` : 'wc_chat_global'

  // Persist active conversation so it survives navigation
  useEffect(() => {
    if (activeConvo) {
      sessionStorage.setItem(sessionKey, JSON.stringify(activeConvo))
    }
  }, [activeConvo, sessionKey])

  // Scroll to bottom on new messages
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, streamingContent, thinking])

  // Close dropdown on outside click
  useEffect(() => {
    function handleClick(e) {
      if (convoDropdownRef.current && !convoDropdownRef.current.contains(e.target)) {
        setShowConvoDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Load available LLM models
  useEffect(() => {
    if (!session?.access_token) return
    api('/chat/models', { token: session.access_token })
      .then(d => {
        const list = d.models || []
        setModels(list)
        if (list.length > 0 && !selectedModel) setSelectedModel(list[0])
      })
      .catch(() => {})
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [session?.access_token])

  // Close model picker on outside click
  useEffect(() => {
    function handleClick(e) {
      if (modelPickerRef.current && !modelPickerRef.current.contains(e.target)) {
        setShowModelPicker(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  // Load media files for @ mentions (only when we have a site — backend GET /sites/:siteId/files)
  useEffect(() => {
    if (!session?.access_token) return
    async function loadMedia() {
      if (siteId) {
        try {
          const res = await api(`/sites/${siteId}/files`, { token: session.access_token })
          const list = Array.isArray(res) ? res : res?.files || []
          setMediaFiles(list.map((f) => ({ ...f, cdn_url: f.public_url || f.cdn_url })))
        } catch {
          setMediaFiles([])
        }
      } else {
        setMediaFiles([])
      }
    }
    loadMedia()
  }, [siteId, session?.access_token])

  // Conversations list is loaded via WebSocket 'chat_list' message when the connection opens

  // ── WebSocket connection ──
  useEffect(() => {
    if (!session?.access_token) return

    const params = new URLSearchParams({ token: session.access_token })
    if (siteId) params.set('site_id', siteId)

    const ws = new WebSocket(`${WS_URL}/chat/ws?${params.toString()}`)

    ws.onopen = () => {
      setWsConnected(true)
      const saved = sessionStorage.getItem(sessionKey)
      if (saved) {
        try {
          const convo = JSON.parse(saved)
          setActiveConvo(convo)
          ws.send(JSON.stringify({ type: 'load_chat', conversation_id: convo.id }))
        } catch (e) {
          sessionStorage.removeItem(sessionKey)
        }
      }
    }

    ws.onmessage = (event) => {
      try {
        const msg = JSON.parse(event.data)
        handleWsMessage(msg)
      } catch (err) {
        console.error('WS parse error:', err)
      }
    }

    ws.onclose = () => {
      setWsConnected(false)
    }

    ws.onerror = (err) => {
      console.error('WS error:', err)
      setWsConnected(false)
    }

    wsRef.current = ws

    return () => {
      ws.close()
      wsRef.current = null
    }
  }, [session?.access_token, siteId])

  function handleWsMessage(msg) {
    switch (msg.type) {
      case 'chat_created': {
        const convo = msg.conversation
        setActiveConvo(convo)
        setConversations((prev) => [convo, ...prev])
        // Don't clear messages — the user message was already added locally
        break
      }

      case 'chat_history': {
        setMessages(msg.messages || [])
        break
      }

      case 'chat_list': {
        setConversations(msg.conversations || [])
        break
      }

      case 'thinking': {
        // Empty content means text is about to stream — clear the indicator
        if (!msg.content) {
          setThinking(null)
        } else {
          setThinking(msg.content)
        }
        break
      }

      case 'delta': {
        setThinking(null)
        setStreamingContent((prev) => prev + msg.content)
        break
      }

      case 'tool_call_start': {
        // Persist the tool call as a message so it remains visible
        setMessages((prev) => [
          ...prev,
          {
            id: msg.id,
            role: 'tool_call',
            name: msg.name,
            arguments: msg.arguments,
            status: 'running',
          },
        ])
        setThinking(`Running ${msg.name}…`)
        break
      }

      case 'tool_result': {
        // Update the matching tool_call message with its result
        setMessages((prev) =>
          prev.map((m) =>
            m.id === msg.id && m.role === 'tool_call'
              ? { ...m, result: msg.result, status: 'done' }
              : m
          )
        )
        // Keep the thinking indicator alive — the AI still needs to process the result
        setThinking('Thinking…')
        break
      }

      case 'code_updated': {
        if (msg.code && onCodeUpdate) {
          onCodeUpdate(msg.code)
        }
        break
      }

      case 'message_done': {
        setThinking(null)
        setSending(false)
        setStreamingContent((prev) => {
          if (prev) {
            setMessages((msgs) => [
              ...msgs,
              { id: crypto.randomUUID(), role: 'assistant', content: prev },
            ])
          }
          return ''
        })
        // Remove any still-running tool_call items (safety net for aborted calls)
        setMessages((prev) =>
          prev.map((m) =>
            m.role === 'tool_call' && m.status === 'running'
              ? { ...m, status: 'done' }
              : m
          )
        )
        break
      }

      case 'title_updated': {
        setConversations((prev) =>
          prev.map((c) =>
            c.id === msg.conversation_id ? { ...c, title: msg.title } : c
          )
        )
        if (activeConvo?.id === msg.conversation_id) {
          setActiveConvo((c) => ({ ...c, title: msg.title }))
        }
        break
      }

      case 'error': {
        setThinking(null)
        setSending(false)
        setStreamingContent('')
        setMessages((prev) => [
          ...prev,
          { id: crypto.randomUUID(), role: 'assistant', content: `Error: ${msg.message}` },
        ])
        break
      }

      case 'model_set': {
        if (msg.model) setSelectedModel(prev => ({ ...prev, ...msg.model }))
        break
      }

      default:
        console.log('Unknown WS message type:', msg.type)
    }
  }

  function wsSend(payload) {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(JSON.stringify(payload))
      return true
    }
    return false
  }

  // Auto-send a message queued from another page (e.g. the home page composer).
  // Only applies to the global (non-site-specific) drawer so site-specific drawers
  // don't accidentally consume the message.
  useEffect(() => {
    if (siteId) return
    if (!chatInitialMessage || !wsConnected) return

    const text = chatInitialMessage
    setChatInitialMessage(null)

    setMessages([{ id: crypto.randomUUID(), role: 'user', content: text }])
    setActiveConvo(null)
    sessionStorage.removeItem(sessionKey)

    wsSend({ type: 'new_chat' })
    wsSend({ type: 'message', content: text })
    setSending(true)
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [chatInitialMessage, wsConnected])

  // ── Actions ──
  function handleNewChat() {
    setShowConvoDropdown(false)
    if (wsSend({ type: 'new_chat', site_id: siteId })) {
      setMessages([])
      setActiveConvo(null)
      sessionStorage.removeItem(sessionKey)
    }
  }

  function handleLoadChat(convo) {
    setShowConvoDropdown(false)
    setActiveConvo(convo)
    wsSend({ type: 'load_chat', conversation_id: convo.id })
  }

  // ── Image upload ──
  async function uploadFile(file) {
    const formData = new FormData()
    formData.append('file', file)

    const token = session?.access_token
    if (!token) return null

    try {
      const res = await fetch(`${API_URL}/chat/upload`, {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      })
      if (!res.ok) {
        const errText = await res.text()
        console.error('Upload failed:', errText)
        return null
      }
      return await res.json()
    } catch (err) {
      console.error('Upload error:', err)
      return null
    }
  }

  function handleFileSelect(e) {
    const files = Array.from(e.target.files || [])
    if (!files.length) return

    const newFiles = files.map((file) => ({
      id: crypto.randomUUID(),
      file,
      preview: URL.createObjectURL(file),
      uploading: true,
      uploaded: false,
      url: null,
      filename: file.name,
      mime_type: file.type,
    }))

    setPendingFiles((prev) => [...prev, ...newFiles])

    // Upload each file
    newFiles.forEach(async (pf) => {
      const result = await uploadFile(pf.file)
      setPendingFiles((prev) =>
        prev.map((f) =>
          f.id === pf.id
            ? { ...f, uploading: false, uploaded: !!result, url: result?.url, filename: result?.filename || f.filename, mime_type: result?.mime_type || f.mime_type }
            : f
        )
      )
    })

    // Reset file input
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  function removePendingFile(id) {
    setPendingFiles((prev) => {
      const file = prev.find((f) => f.id === id)
      if (file?.preview) URL.revokeObjectURL(file.preview)
      return prev.filter((f) => f.id !== id)
    })
  }

  function handleSend() {
    const text = input.trim()
    const hasFiles = pendingFiles.some((f) => f.uploaded)
    if ((!text && !hasFiles) || sending) return

    // Check if any files are still uploading
    if (pendingFiles.some((f) => f.uploading)) return

    // Build attachments from uploaded files
    const attachments = pendingFiles
      .filter((f) => f.uploaded && f.url)
      .map((f) => ({ url: f.url, filename: f.filename, mime_type: f.mime_type }))

    // Build message payload
    const payload = {
      type: 'message',
      content: text,
      attachments: attachments.length > 0 ? attachments : undefined,
      model_slug: selectedModel?.slug || undefined,
    }

    if (!activeConvo) {
      wsSend({ type: 'new_chat', site_id: siteId })
      payload.site_id = siteId
    } else {
      payload.conversation_id = activeConvo.id
    }

    wsSend(payload)

    // Add to local messages with attachment previews
    setMessages((prev) => [
      ...prev,
      {
        id: crypto.randomUUID(),
        role: 'user',
        content: text,
        attachments: pendingFiles.filter((f) => f.uploaded).map((f) => ({
          url: f.url,
          preview: f.preview,
          filename: f.filename,
        })),
      },
    ])
    setInput('')
    setPendingFiles([])
    setSending(true)
    setShowMention(false)
  }

  // Handle @ mention in input
  function handleInputChange(e) {
    const val = e.target.value
    setInput(val)

    // Detect @ trigger
    const lastAt = val.lastIndexOf('@')
    if (lastAt >= 0) {
      const afterAt = val.slice(lastAt + 1)
      if (!afterAt.includes(' ') && afterAt.length < 40) {
        setShowMention(true)
        setMentionQuery(afterAt)
        return
      }
    }
    setShowMention(false)
  }

  function handleMentionSelect(file) {
    const lastAt = input.lastIndexOf('@')
    const before = input.slice(0, lastAt)
    setInput(before + '@' + file.filename + ' ')
    setShowMention(false)
    inputRef.current?.focus()
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const activeTitle = activeConvo?.title || 'New Chat'

  return (
    <div className="flex h-full w-full flex-col bg-slate-950">
      {/* ── Header ── */}
      <div className="flex h-14 shrink-0 items-center justify-between border-b border-white/10 px-4">
        <div className="relative flex items-center gap-2 min-w-0" ref={convoDropdownRef}>
          <Sparkles className="h-4 w-4 text-violet-400 shrink-0" />
          <button
            onClick={() => setShowConvoDropdown((o) => !o)}
            className="flex items-center gap-1 text-sm font-medium text-white truncate hover:text-slate-200 transition"
          >
            <span className="truncate max-w-[180px]">{activeTitle}</span>
            <ChevronDown className={`h-3.5 w-3.5 text-slate-400 transition-transform ${showConvoDropdown ? 'rotate-180' : ''}`} />
          </button>

          {/* Conversation dropdown */}
          {showConvoDropdown && (
            <div className="absolute left-0 top-full z-20 mt-2 w-72 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-2xl">
              <div className="p-1.5">
                <button
                  onClick={handleNewChat}
                  className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-blue-400 transition hover:bg-white/5"
                >
                  <Plus className="h-4 w-4" />
                  New Chat
                </button>
              </div>
              {conversations.length > 0 && (
                <>
                  <div className="border-t border-white/5" />
                  <div className="max-h-64 overflow-y-auto p-1.5">
                    {conversations.map((c) => (
                      <button
                        key={c.id}
                        onClick={() => handleLoadChat(c)}
                        className={`flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-left transition hover:bg-white/5 ${
                          activeConvo?.id === c.id ? 'bg-white/5 text-white' : 'text-slate-400'
                        }`}
                      >
                        <MessageSquare className="h-3.5 w-3.5 shrink-0" />
                        <span className="truncate">{c.title || 'Untitled'}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        <div className="flex items-center gap-1">
          <div className={`h-2 w-2 rounded-full ${wsConnected ? 'bg-emerald-400' : 'bg-red-400'}`} title={wsConnected ? 'Connected' : 'Disconnected'} />
          <button
            onClick={handleNewChat}
            className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
            title="New Chat"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* ── Messages ── */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.length === 0 && !thinking && !streamingContent && (
          <div className="flex flex-col items-center justify-center h-full text-center px-4">
            <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-violet-600/10 text-violet-400">
              <Sparkles className="h-6 w-6" />
            </div>
            <h3 className="text-sm font-medium text-white mb-1">AI Assistant</h3>
            <p className="text-xs text-slate-500 max-w-[280px]">
              {siteId
                ? 'Ask me to edit your site, add sections, fix bugs, or change styles. Use @filename to reference media.'
                : 'Ask me to create sites, manage your projects, edit code, delete media, or anything else. Use @filename to reference media.'}
            </p>
          </div>
        )}

        {messages.map((msg) =>
          msg.role === 'tool_call' ? (
            <ToolCallBubble
              key={msg.id}
              name={msg.name}
              args={msg.arguments}
              result={msg.result}
              status={msg.status}
            />
          ) : (
            <MessageBubble key={msg.id} role={msg.role} content={msg.content} attachments={msg.attachments} />
          )
        )}

        {streamingContent && (
          <MessageBubble role="assistant" content={streamingContent} isStreaming />
        )}

        {thinking && <ThinkingIndicator text={thinking} />}

        <div ref={messagesEndRef} />
      </div>

      {/* ── Input ── */}
      <div className="shrink-0 border-t border-white/10 p-3">
        <div className="relative">
          {showMention && mediaFiles.length > 0 && (
            <MentionDropdown
              query={mentionQuery}
              mediaFiles={mediaFiles}
              onSelect={handleMentionSelect}
            />
          )}

          {/* Pending file previews */}
          {pendingFiles.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-2">
              {pendingFiles.map((pf) => (
                <div key={pf.id} className="relative group">
                  <img
                    src={pf.preview}
                    alt={pf.filename}
                    className={`h-16 w-16 rounded-lg object-cover border ${
                      pf.uploading ? 'border-amber-500/50 opacity-60' : pf.uploaded ? 'border-emerald-500/50' : 'border-red-500/50'
                    }`}
                  />
                  {pf.uploading && (
                    <div className="absolute inset-0 flex items-center justify-center">
                      <Loader2 className="h-4 w-4 animate-spin text-white" />
                    </div>
                  )}
                  {!pf.uploading && !pf.uploaded && (
                    <div className="absolute inset-0 flex items-center justify-center bg-black/40 rounded-lg">
                      <span className="text-[10px] text-red-400">Failed</span>
                    </div>
                  )}
                  <button
                    onClick={() => removePendingFile(pf.id)}
                    className="absolute -top-1.5 -right-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-slate-800 border border-white/10 text-slate-400 opacity-0 group-hover:opacity-100 transition hover:text-white"
                  >
                    <X className="h-3 w-3" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="flex items-end gap-2 rounded-xl border border-white/10 bg-white/[0.03] p-2 focus-within:border-violet-500/50 transition">
            {/* Image upload button */}
            <button
              onClick={() => fileInputRef.current?.click()}
              disabled={sending}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-40"
              title="Upload image"
            >
              <ImagePlus className="h-4 w-4" />
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              multiple
              className="hidden"
              onChange={handleFileSelect}
            />

            <textarea
              ref={inputRef}
              value={input}
              onChange={handleInputChange}
              onKeyDown={handleKeyDown}
              placeholder={siteId ? 'Ask AI to edit your site...' : 'Ask AI anything about your sites...'}
              rows={1}
              className="flex-1 resize-none bg-transparent text-sm text-white placeholder-slate-500 outline-none max-h-32"
              style={{ minHeight: '24px' }}
              onInput={(e) => {
                e.target.style.height = '24px'
                e.target.style.height = Math.min(e.target.scrollHeight, 128) + 'px'
              }}
            />
            <button
              onClick={handleSend}
              disabled={(!input.trim() && !pendingFiles.some((f) => f.uploaded)) || sending || pendingFiles.some((f) => f.uploading)}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {sending ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-4 w-4" />
              )}
            </button>
          </div>
          <div className="mt-1.5 flex items-center justify-between gap-2 px-1">
            <p className="text-[11px] text-slate-600 truncate">
              <span className="hidden sm:inline">Type </span><span className="text-slate-500">@</span> <span className="hidden sm:inline">to reference media &middot;</span> <ImagePlus className="inline h-3 w-3" /> <span className="hidden sm:inline">to upload</span>
            </p>

            {/* Model picker */}
            {models.length > 0 && (
              <div className="relative" ref={modelPickerRef}>
                <button
                  onClick={() => setShowModelPicker(p => !p)}
                  className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] text-slate-500 hover:text-slate-300 hover:bg-white/5 transition"
                  title="Select AI model"
                >
                  <Cpu className="h-3 w-3" />
                  <span className="max-w-[100px] truncate">{selectedModel?.name || 'Model'}</span>
                  {showModelPicker
                    ? <ChevronUp className="h-2.5 w-2.5" />
                    : <ChevronDown className="h-2.5 w-2.5" />}
                </button>

                {showModelPicker && (
                  <div className="absolute bottom-full right-0 mb-1.5 w-64 overflow-hidden rounded-xl border border-white/10 bg-slate-900 shadow-2xl z-20">
                    <div className="px-3 py-2 border-b border-white/5">
                      <p className="text-[11px] font-medium text-slate-400 uppercase tracking-wide">Select Model</p>
                    </div>
                    <div className="p-1">
                      {models.map(m => (
                        <button
                          key={m.slug}
                          onClick={() => {
                            setSelectedModel(m)
                            setShowModelPicker(false)
                            wsSend({ type: 'set_model', slug: m.slug })
                          }}
                          className={`flex w-full flex-col items-start rounded-lg px-3 py-2 text-left transition hover:bg-white/5 ${
                            selectedModel?.slug === m.slug ? 'bg-violet-600/10' : ''
                          }`}
                        >
                          <div className="flex w-full items-center justify-between">
                            <span className={`text-sm font-medium ${selectedModel?.slug === m.slug ? 'text-violet-300' : 'text-white'}`}>
                              {m.name}
                            </span>
                            {selectedModel?.slug === m.slug && (
                              <CheckCircle2 className="h-3 w-3 text-violet-400 shrink-0" />
                            )}
                          </div>
                          {m.description && (
                            <span className="text-[11px] text-slate-500 mt-0.5 leading-tight">{m.description}</span>
                          )}
                          {m.context_window && (
                            <span className="text-[10px] text-slate-600 mt-0.5">
                              {(m.context_window / 1000).toFixed(0)}K context
                            </span>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
