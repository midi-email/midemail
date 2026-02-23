import { useEffect, useMemo, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'

/* ─── Shared UI ─── */

function Icon({ d, className = 'h-4 w-4' }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d={d} /></svg>
}

const Icons = {
  home:   'M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10',
  key:    'M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4',
  mail:   'M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z M22 6l-10 7L2 6',
  admin:  'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  shield: 'M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z',
  search: 'M11 17.25a6.25 6.25 0 1 1 0-12.5 6.25 6.25 0 0 1 0 12.5z M16 16l4.5 4.5',
  menu:   'M3 12h18 M3 6h18 M3 18h18',
  x:      'M18 6L6 18 M6 6l12 12',
  chevD:  'M6 9l6 6 6-6',
  chevR:  'M9 18l6-6-6-6',
  arrowL: 'M19 12H5 M12 5l-7 7 7 7',
  arrowR: 'M5 12h14 M12 5l7 7-7 7',
}
function Ico({ name, className }) {
  return <Icon d={Icons[name]} className={className} />
}

function Badge({ children, color = 'slate' }) {
  const colors = {
    slate: 'border-white/15 bg-white/5 text-slate-400',
    blue: 'border-blue-500/30 bg-blue-500/10 text-blue-300',
    green: 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300',
    amber: 'border-amber-500/30 bg-amber-500/10 text-amber-300',
    red: 'border-red-500/30 bg-red-500/10 text-red-300',
  }
  return (
    <span className={`inline-flex items-center rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold ${colors[color]}`}>
      {children}
    </span>
  )
}

function Method({ m }) {
  const c = { GET: 'green', POST: 'blue', PUT: 'amber', DELETE: 'red', PATCH: 'amber' }
  return <Badge color={c[m] ?? 'slate'}>{m}</Badge>
}

function Endpoint({ method, path, description, params, response }) {
  return (
    <div className="mb-5 rounded-xl border border-white/[0.08] bg-white/[0.02]">
      <div className="flex items-center gap-2.5 border-b border-white/[0.07] px-4 py-3">
        <Method m={method} />
        <code className="text-sm font-semibold text-white">{path}</code>
      </div>
      <div className="px-4 py-3">
        <p className="text-sm text-slate-400">{description}</p>
        {params && (
          <div className="mt-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">Body / Params</p>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-[11px] leading-relaxed text-slate-300">
              {params}
            </pre>
          </div>
        )}
        {response && (
          <div className="mt-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wider text-slate-600">Response</p>
            <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-[11px] leading-relaxed text-emerald-300">
              {response}
            </pre>
          </div>
        )}
      </div>
    </div>
  )
}

function ApiShell({ title, badge, children }) {
  return (
    <article className="mx-auto max-w-2xl px-2 py-2">
      <div className="mb-5 flex items-center gap-2">
        <Badge>{badge}</Badge>
      </div>
      <h2 className="mb-6 text-2xl font-bold text-white">{title}</h2>
      {children}
    </article>
  )
}

function Note({ children }) {
  return (
    <div className="mb-5 rounded-xl border border-blue-500/20 bg-blue-500/10 px-4 py-3 text-sm leading-relaxed text-blue-200">
      {children}
    </div>
  )
}

/* ─── Layout + Search ─── */
const SIDEBAR = [
  {
    section: 'Getting Started',
    items: [
      { path: '', label: 'Overview', icon: 'home' },
      { path: 'auth', label: 'Authentication', icon: 'key' },
    ],
  },
  {
    section: 'Reference',
    items: [
      { path: 'mail', label: 'Mail APIs', icon: 'mail' },
      { path: 'admin', label: 'Admin APIs', icon: 'admin' },
      { path: 'security', label: 'Security & Scopes', icon: 'shield' },
    ],
  },
]

const SEARCH_INDEX = [
  { path: '', title: 'API Docs Overview', desc: 'Entrypoint for auth, mail, admin and security APIs', keywords: ['overview', 'intro', 'start'] },
  { path: 'auth', title: 'Authentication', desc: 'OAuth, JWT and API key usage', keywords: ['oauth', 'jwt', 'login', 'token'] },
  { path: 'mail', title: 'Mail APIs', desc: 'Mailboxes, folders, messages, send endpoint', keywords: ['mail', 'inbox', 'send', 'message'] },
  { path: 'admin', title: 'Admin APIs', desc: 'Organizations, domains, members, API keys, webhooks', keywords: ['admin', 'domain', 'org', 'webhook'] },
  { path: 'security', title: 'Security & Scopes', desc: 'Scopes table and webhook signature verification', keywords: ['security', 'scopes', 'signature'] },
]

function SearchModal({ open, onClose }) {
  const [q, setQ] = useState('')
  const navigate = useNavigate()

  useEffect(() => {
    if (!open) return
    setQ('')
  }, [open])

  useEffect(() => {
    const fn = (e) => {
      if (e.key === 'Escape' && open) onClose()
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [open, onClose])

  const results = useMemo(() => {
    if (!q.trim()) return SEARCH_INDEX
    const s = q.toLowerCase()
    return SEARCH_INDEX.filter((r) =>
      r.title.toLowerCase().includes(s) ||
      r.desc.toLowerCase().includes(s) ||
      r.keywords.some((k) => k.includes(s)),
    )
  }, [q])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-900/95 shadow-2xl shadow-black/50 backdrop-blur-xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5">
          <Ico name="search" className="h-4 w-4 flex-shrink-0 text-slate-500" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search API docs..."
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
          />
          <kbd className="rounded border border-white/[0.08] bg-slate-800/60 px-2 py-0.5 font-mono text-[10px] text-slate-600">ESC</kbd>
        </div>
        <div className="max-h-[50vh] overflow-y-auto py-1.5">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">No results for &ldquo;{q}&rdquo;</div>
          ) : (
            results.map((doc) => (
              <button
                key={doc.path}
                onClick={() => {
                  onClose()
                  navigate(`/api-docs/${doc.path}`)
                }}
                className="group flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-white/[0.04]"
              >
                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white/[0.04] transition group-hover:bg-blue-500/10">
                  <Ico name="key" className="h-3.5 w-3.5 text-slate-500 transition group-hover:text-blue-400" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-medium text-slate-200 transition group-hover:text-white">{doc.title}</p>
                  <p className="truncate text-xs text-slate-600">{doc.desc}</p>
                </div>
                <Ico name="chevR" className="h-3.5 w-3.5 flex-shrink-0 text-slate-700 transition group-hover:text-slate-400" />
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

function SidebarNav({ onOpenSearch, onClose }) {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState({})
  const toggle = (section) => setCollapsed((p) => ({ ...p, [section]: !p[section] }))

  return (
    <div className="flex h-full flex-col">
      <div className="px-3 pb-2 pt-4">
        <button
          onClick={onOpenSearch}
          className="flex w-full items-center gap-2.5 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-xs text-slate-500 transition hover:border-white/[0.12] hover:bg-white/[0.04] hover:text-slate-400"
        >
          <Ico name="search" className="h-3.5 w-3.5 flex-shrink-0" />
          <span className="flex-1 text-left">Search API docs...</span>
          <kbd className="rounded border border-white/[0.06] bg-slate-800/50 px-1 py-0.5 font-mono text-[9px] text-slate-600">⌘K</kbd>
        </button>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 pb-6">
        {SIDEBAR.map(({ section, items }, idx) => {
          const isCollapsed = collapsed[section]
          return (
            <div key={section} className={idx > 0 ? 'mt-4' : 'mt-2'}>
              <button
                onClick={() => toggle(section)}
                className="group flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 transition hover:bg-white/[0.03]"
              >
                <span className="flex-1 text-left text-[10px] font-semibold uppercase tracking-widest text-slate-500/80">{section}</span>
                <Ico name="chevD" className={`h-3 w-3 text-slate-600 transition-transform duration-150 ${isCollapsed ? '-rotate-90' : ''}`} />
              </button>
              {!isCollapsed && (
                <ul className="mt-1 space-y-0.5">
                  {items.map(({ path, label, icon }) => {
                    const href = `/api-docs/${path}`
                    const active = path === ''
                      ? location.pathname === '/api-docs' || location.pathname === '/api-docs/'
                      : location.pathname.startsWith(href)
                    return (
                      <li key={path || 'root'}>
                        <NavLink
                          to={href}
                          end={path === ''}
                          onClick={onClose}
                          className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[13px] transition-all duration-150 ${
                            active ? 'bg-blue-500/10 font-medium text-blue-300' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                          }`}
                        >
                          {active && <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-blue-500" />}
                          <Ico name={icon} className={`h-3.5 w-3.5 flex-shrink-0 ${active ? 'text-blue-400' : 'text-slate-600 group-hover:text-slate-400'}`} />
                          {label}
                        </NavLink>
                      </li>
                    )
                  })}
                </ul>
              )}
            </div>
          )
        })}
      </nav>
      <div className="border-t border-white/[0.06] px-3 py-3">
        <Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 transition hover:bg-white/[0.04] hover:text-slate-300">
          <Ico name="arrowL" className="h-3 w-3" />
          Back to Middl Mail
        </Link>
      </div>
    </div>
  )
}

function ApiDocsLayout({ children, prev, next }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setSidebarOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    const fn = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen((s) => !s)
      }
    }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [])

  return (
    <div className="min-h-screen bg-[#060b17] text-white antialiased">
      <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-white/[0.07] bg-[#060b17]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <button onClick={() => setSidebarOpen((s) => !s)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white lg:hidden" aria-label="Toggle sidebar">
            {sidebarOpen ? <Ico name="x" className="h-5 w-5" /> : <Ico name="menu" className="h-5 w-5" />}
          </button>
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="Middl Mail" className="h-6 w-6" />
            <span className="text-sm font-bold tracking-wide text-white">Middl Mail</span>
          </Link>
          <span className="text-slate-700">/</span>
          <Link to="/api-docs" className="text-[13px] font-medium text-slate-400 transition hover:text-white">API Docs</Link>
          <button
            onClick={() => setSearchOpen(true)}
            className="ml-2 hidden items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-sm text-slate-500 transition hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-slate-400 sm:flex"
          >
            <Ico name="search" className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Search API docs...</span>
            <kbd className="hidden items-center gap-0.5 rounded border border-white/[0.08] bg-slate-800/60 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 md:flex">⌘K</kbd>
          </button>
          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setSearchOpen(true)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white sm:hidden" aria-label="Search">
              <Ico name="search" className="h-5 w-5" />
            </button>
            <Link to="/docs" className="hidden text-[13px] text-slate-400 transition hover:text-white sm:block">Docs</Link>
            <Link to="/sign-in" className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow shadow-blue-900/40 transition hover:bg-blue-500">
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />}

      <aside className={`fixed left-0 top-14 z-40 h-[calc(100vh-3.5rem)] w-60 overflow-hidden border-r border-white/[0.06] bg-[#060b17]/95 backdrop-blur-xl transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarNav onOpenSearch={() => { setSidebarOpen(false); setSearchOpen(true) }} onClose={() => setSidebarOpen(false)} />
      </aside>

      <div className="pt-14 lg:pl-60">
        <main className="mx-auto max-w-3xl px-6 py-10 lg:px-12 lg:py-12">
          {children}
          {(prev || next) && (
            <div className="mt-16 grid grid-cols-2 gap-4 border-t border-white/[0.07] pt-8">
              {prev ? (
                <Link to={`/api-docs/${prev.path}`} className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-slate-900/30 px-5 py-4 transition hover:border-blue-500/20 hover:bg-slate-900/60">
                  <Ico name="arrowL" className="h-4 w-4 flex-shrink-0 text-slate-600 transition group-hover:text-blue-400" />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Previous</p>
                    <p className="text-sm font-medium text-slate-300 transition group-hover:text-white">{prev.label}</p>
                  </div>
                </Link>
              ) : <span />}
              {next ? (
                <Link to={`/api-docs/${next.path}`} className="group flex items-center justify-end gap-3 rounded-xl border border-white/[0.07] bg-slate-900/30 px-5 py-4 text-right transition hover:border-blue-500/20 hover:bg-slate-900/60">
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Next</p>
                    <p className="text-sm font-medium text-slate-300 transition group-hover:text-white">{next.label}</p>
                  </div>
                  <Ico name="arrowR" className="h-4 w-4 flex-shrink-0 text-slate-600 transition group-hover:text-blue-400" />
                </Link>
              ) : <span />}
            </div>
          )}
        </main>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}

/* ─── Pages ─── */

function ApiHomePage() {
  return (
    <ApiDocsLayout prev={null} next={{ path: 'auth', label: 'Authentication' }}>
      <article>
        <div className="relative mb-10">
          <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-blue-600/[0.06] blur-3xl" />
          <span className="relative mb-4 inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-400">
            <Ico name="key" className="h-3 w-3" />
            API Reference
          </span>
          <h1 className="relative mt-3 text-4xl font-bold leading-tight tracking-tight text-white">Middl Mail API Docs</h1>
          <p className="relative mt-3 max-w-2xl text-base leading-relaxed text-slate-400">
            Integrate mailbox provisioning, domain controls, member workflows, and secure delivery operations using Middl Mail APIs.
          </p>
        </div>

        <div className="mb-10 grid gap-3 sm:grid-cols-2">
          {[
            ['auth', 'Authentication', 'OAuth flow, JWT usage, and API keys', 'key'],
            ['mail', 'Mail APIs', 'Mailboxes, folders, messages, and send', 'mail'],
            ['admin', 'Admin APIs', 'Organizations, domains, members, webhooks', 'admin'],
            ['security', 'Security & Scopes', 'Scope matrix and signature verification', 'shield'],
          ].map(([path, title, desc, icon]) => (
            <Link
              key={path}
              to={`/api-docs/${path}`}
              className="group rounded-xl border border-white/[0.07] bg-white/[0.02] p-5 transition hover:border-blue-500/25 hover:bg-blue-500/[0.03]"
            >
              <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-500/10">
                <Ico name={icon} className="h-5 w-5 text-blue-300" />
              </div>
              <h3 className="text-sm font-semibold text-white transition group-hover:text-blue-300">{title}</h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">{desc}</p>
            </Link>
          ))}
        </div>

        <div className="rounded-xl border border-white/[0.07] bg-white/[0.02] p-5">
          <h2 className="text-base font-semibold text-white">Base URL</h2>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-3 text-[12px] text-slate-300">{`http://localhost:8080`}</pre>
          <p className="mt-3 text-sm text-slate-400">
            Use <code className="rounded bg-slate-800 px-1.5 py-0.5 text-[12px] text-slate-200">Authorization: Bearer ...</code> with JWT tokens or org API keys depending on endpoint type.
          </p>
        </div>
      </article>
    </ApiDocsLayout>
  )
}

function AuthPage() {
  return (
    <ApiDocsLayout prev={{ path: '', label: 'Overview' }} next={{ path: 'mail', label: 'Mail APIs' }}>
      <ApiShell title="Authentication" badge="Auth">
        <Note>
          Middl Mail uses <strong>JWT bearer tokens</strong> for user endpoints and <strong>scoped API keys</strong> for <code className="rounded bg-blue-900/40 px-1.5 text-[12px]">/v1</code> automation routes. All endpoints require HTTPS.
        </Note>

        <h3 className="mb-3 text-base font-semibold text-white">OAuth flow</h3>
        <Endpoint
          method="GET"
          path="/auth/google/url"
          description="Returns the Google OAuth authorization URL. Redirect the user to this URL to begin sign-in."
          response={`{ "url": "https://accounts.google.com/o/oauth2/auth?..." }`}
        />
        <Endpoint
          method="POST"
          path="/auth/google/callback"
          description="Exchange the OAuth code for a session. Returns access and refresh tokens."
          params={`{ "code": "4/0AX..." }`}
          response={`{ "access_token": "eyJ...", "refresh_token": "eyJ...", "expires_in": 3600 }`}
        />
        <Endpoint
          method="POST"
          path="/auth/refresh"
          description="Refresh an expired access token using a valid refresh token."
          params={`{ "refresh_token": "eyJ..." }`}
          response={`{ "access_token": "eyJ...", "expires_in": 3600 }`}
        />

        <h3 className="mb-3 mt-6 text-base font-semibold text-white">Using API keys</h3>
        <p className="mb-4 text-sm text-slate-400">For server-to-server automation, use an org API key with a scoped <code className="rounded bg-slate-800 px-1.5 text-[12px] text-slate-200">Authorization</code> header:</p>
        <pre className="mb-4 overflow-x-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-300">
{`Authorization: Bearer mk_live_xxxxxxxxxxxxxxxx`}
        </pre>
        <p className="text-sm text-slate-400">API keys are created in Admin Portal → API Keys. Each key has one or more scopes: <code className="rounded bg-slate-800 px-1.5 text-[12px] text-slate-200">domains:read</code>, <code className="rounded bg-slate-800 px-1.5 text-[12px] text-slate-200">mailboxes:write</code>, <code className="rounded bg-slate-800 px-1.5 text-[12px] text-slate-200">admin:*</code>.</p>
      </ApiShell>
    </ApiDocsLayout>
  )
}

function MailApiPage() {
  return (
    <ApiDocsLayout prev={{ path: 'auth', label: 'Authentication' }} next={{ path: 'admin', label: 'Admin APIs' }}>
      <ApiShell title="Mail APIs" badge="Mail">
        <Note>These endpoints power the Mail Client. They require a valid JWT bearer token.</Note>

      <h3 className="mb-3 text-base font-semibold text-white">Mailboxes</h3>
      <Endpoint
        method="GET"
        path="/mail/mailboxes"
        description="List all mailboxes accessible to the authenticated user."
        response={`{ "mailboxes": [{ "id": "mbx_123", "email": "ops@acme.co.za" }] }`}
      />

      <h3 className="mb-3 mt-6 text-base font-semibold text-white">Folders &amp; Messages</h3>
      <Endpoint
        method="GET"
        path="/mail/folders"
        description="List folders (Inbox, Sent, Drafts, Archive, Trash) for the selected mailbox."
        response={`{ "folders": [{ "name": "Inbox", "unread": 2 }] }`}
      />
      <Endpoint
        method="GET"
        path="/mail/messages"
        description="List messages in a folder. Supports ?folder=Inbox&page=1&limit=25."
        response={`{ "messages": [...], "total": 48 }`}
      />
      <Endpoint
        method="GET"
        path="/mail/messages/:id"
        description="Fetch a single message including full body and attachments."
        response={`{ "id": "msg_abc", "subject": "Hello", "body": "...", "from": "..." }`}
      />

      <h3 className="mb-3 mt-6 text-base font-semibold text-white">Send</h3>
        <Endpoint
          method="POST"
          path="/v1/mail/send"
          description="Send a message from a provisioned mailbox. Requires mailboxes:send scope."
          params={`{
  "from": "ops@acme.co.za",
  "to": ["user@example.com"],
  "subject": "Hello",
  "text": "Plain text body",
  "html": "<p>HTML body</p>"
}`}
          response={`{ "message_id": "msg_xyz", "queued": true }`}
        />
      </ApiShell>
    </ApiDocsLayout>
  )
}

function AdminApiPage() {
  return (
    <ApiDocsLayout prev={{ path: 'mail', label: 'Mail APIs' }} next={{ path: 'security', label: 'Security & Scopes' }}>
      <ApiShell title="Admin APIs" badge="Admin">
        <Note>Admin endpoints require an org API key with the appropriate scope, or a JWT from an admin-role user.</Note>

      <h3 className="mb-3 text-base font-semibold text-white">Organizations</h3>
      <Endpoint method="GET" path="/admin/organizations" description="List organizations the user belongs to." />
      <Endpoint
        method="POST"
        path="/admin/organizations"
        description="Create a new organization."
        params={`{ "name": "Acme Corp" }`}
        response={`{ "id": "org_abc", "name": "Acme Corp" }`}
      />

      <h3 className="mb-3 mt-6 text-base font-semibold text-white">Domains</h3>
      <Endpoint method="GET" path="/admin/domains" description="List all domains for the organization." />
      <Endpoint
        method="POST"
        path="/admin/domains"
        description="Add a new domain. Returns required DNS records for verification."
        params={`{ "domain": "acme.co.za" }`}
        response={`{ "id": "dom_abc", "dns_records": [...] }`}
      />
      <Endpoint method="POST" path="/admin/domains/:id/verify" description="Trigger DNS verification for a domain." />
      <Endpoint method="DELETE" path="/admin/domains/:id" description="Remove a domain and all associated mailboxes." />

      <h3 className="mb-3 mt-6 text-base font-semibold text-white">Mailboxes</h3>
      <Endpoint
        method="POST"
        path="/admin/mailboxes"
        description="Create a mailbox on a verified domain. Requires mailboxes:write scope."
        params={`{ "email": "support@acme.co.za", "display_name": "Support" }`}
        response={`{ "id": "mbx_123", "email": "support@acme.co.za" }`}
      />
      <Endpoint method="GET" path="/admin/mailboxes" description="List all mailboxes for the organization." />
      <Endpoint method="DELETE" path="/admin/mailboxes/:id" description="Delete a mailbox and its associated data." />

      <h3 className="mb-3 mt-6 text-base font-semibold text-white">Members &amp; Invites</h3>
      <Endpoint method="GET" path="/admin/members" description="List all members of the organization." />
      <Endpoint
        method="POST"
        path="/admin/invites"
        description="Invite a user to the organization by email."
        params={`{ "email": "user@example.com", "role": "member" }`}
      />

      <h3 className="mb-3 mt-6 text-base font-semibold text-white">API Keys &amp; Webhooks</h3>
      <Endpoint
        method="POST"
        path="/admin/api-keys"
        description="Create a scoped API key."
        params={`{ "name": "CRM integration", "scopes": ["mailboxes:write", "domains:read"] }`}
        response={`{ "key": "mk_live_xxxx", "id": "key_abc" }`}
      />
        <Endpoint
          method="POST"
          path="/admin/webhooks"
          description="Register a webhook endpoint for org events."
          params={`{ "url": "https://yourapp.com/hooks/mail", "events": ["message.received"] }`}
        />
      </ApiShell>
    </ApiDocsLayout>
  )
}

function SecurityPage() {
  return (
    <ApiDocsLayout prev={{ path: 'admin', label: 'Admin APIs' }} next={null}>
      <ApiShell title="Security" badge="Security">
        <h3 className="mb-3 text-base font-semibold text-white">Authentication model</h3>
        <p className="mb-4 text-sm text-slate-400">Middl Mail uses two auth mechanisms:</p>
        <div className="mb-5 grid gap-3 sm:grid-cols-2">
          {[
            { t: 'JWT Bearer Token', d: 'Issued after Google OAuth. Used by the Mail Client and Admin Portal UI. Short-lived (1 hour), refreshable.' },
            { t: 'Org API Key', d: 'Long-lived, scoped key for server-to-server use. Prefixed mk_live_. Created per organization.' },
          ].map(({ t, d }) => (
            <div key={t} className="rounded-xl border border-white/[0.08] bg-white/[0.02] p-4">
              <p className="mb-1 text-sm font-semibold text-white">{t}</p>
              <p className="text-xs text-slate-500">{d}</p>
            </div>
          ))}
        </div>

      <h3 className="mb-3 mt-6 text-base font-semibold text-white">API key scopes</h3>
      <div className="overflow-x-auto rounded-xl border border-white/[0.08]">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/[0.07] bg-white/[0.02]">
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">Scope</th>
              <th className="px-4 py-2.5 text-left text-[10px] font-semibold uppercase tracking-wider text-slate-500">Grants access to</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/[0.05]">
            {[
              ['domains:read', 'List and read domain details'],
              ['domains:write', 'Create, update, verify, and delete domains'],
              ['mailboxes:read', 'List and read mailbox details'],
              ['mailboxes:write', 'Create, update, and delete mailboxes'],
              ['mailboxes:send', 'Send email via /v1/mail/send'],
              ['members:read', 'List organization members'],
              ['members:write', 'Invite and remove members'],
              ['webhooks:write', 'Create and delete webhooks'],
              ['admin:*', 'Full admin access — all scopes above'],
            ].map(([scope, desc]) => (
              <tr key={scope} className="hover:bg-white/[0.02]">
                <td className="px-4 py-2.5"><code className="rounded bg-slate-800 px-1.5 py-0.5 text-[11px] text-slate-200">{scope}</code></td>
                <td className="px-4 py-2.5 text-slate-400">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

        <h3 className="mb-3 mt-6 text-base font-semibold text-white">Webhook signature verification</h3>
        <p className="mb-3 text-sm text-slate-400">Every webhook payload includes an <code className="rounded bg-slate-800 px-1.5 text-[12px] text-slate-200">X-Middl-Mail-Signature</code> header. Verify it with your webhook secret:</p>
        <pre className="overflow-x-auto rounded-lg bg-slate-900 p-3 text-[11px] text-slate-300">
{`// Node.js example
const sig = req.headers['x-midemail-signature']
const expected = crypto
  .createHmac('sha256', process.env.WEBHOOK_SECRET)
  .update(JSON.stringify(req.body))
  .digest('hex')
if (sig !== expected) return res.status(401).end()`}
        </pre>
      </ApiShell>
    </ApiDocsLayout>
  )
}

/* ─── Nav ─── */

export function ApiDocsPage() {
  return (
    <Routes>
      <Route path="" element={<ApiHomePage />} />
      <Route path="auth" element={<AuthPage />} />
      <Route path="mail" element={<MailApiPage />} />
      <Route path="admin" element={<AdminApiPage />} />
      <Route path="security" element={<SecurityPage />} />
      <Route path="*" element={<Navigate to="/api-docs" replace />} />
    </Routes>
  )
}
