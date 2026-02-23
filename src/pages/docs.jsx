import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Link, NavLink, Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom'

const COMPANY = 'Webcrft Labs (Pty) Ltd'
const UPDATED = '1 June 2026'
const GITHUB = 'https://github.com/pc/midemail'

/* ─── Inline SVG icons (no extra dep) ─── */
function Icon({ d, className = 'h-4 w-4' }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true"><path d={d} /></svg>
}
const Icons = {
  home:    'd="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z M9 22V12h6v10"',
  rocket:  'd="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z M12 15l-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0 M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"',
  inbox:   'd="M22 12h-6l-2 3h-4l-2-3H2 M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"',
  admin:   'd="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"',
  key:     'd="M21 2l-2 2m-7.61 7.61a5.5 5.5 0 1 1-7.778 7.778 5.5 5.5 0 0 1 7.777-7.777zm0 0L15.5 7.5m0 0l3 3L22 7l-3-3m-3.5 3.5L19 4"',
  book:    'd="M4 19.5A2.5 2.5 0 0 1 6.5 17H20 M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"',
  shield:  'd="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"',
  file:    'd="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6 M16 13H8 M16 17H8 M10 9H8"',
  search:  'd="M11 17.25a6.25 6.25 0 1 1 0-12.5 6.25 6.25 0 0 1 0 12.5z M16 16l4.5 4.5"',
  arrowL:  'd="M19 12H5 M12 5l-7 7 7 7"',
  arrowR:  'd="M5 12h14 M12 5l7 7-7 7"',
  x:       'd="M18 6L6 18 M6 6l12 12"',
  menu:    'd="M3 12h18 M3 6h18 M3 18h18"',
  chevD:   'd="M6 9l6 6 6-6"',
  chevR:   'd="M9 18l6-6-6-6"',
  check:   'd="M20 6L9 17l-5-5"',
  copy:    'd="M8 17.929H6c-1.105 0-2-.912-2-2.036V5.036C4 3.912 4.895 3 6 3h8c1.105 0 2 .912 2 2.036v1.866m-6 .17h8c1.105 0 2 .91 2 2.035v10.857C20 21.088 19.105 22 18 22h-8c-1.105 0-2-.912-2-2.036V9.107c0-1.124.895-2.036 2-2.036z"',
}
function Ico({ name, className }) { return <Icon d={Icons[name]} className={className} /> }

/* ─── Search ─── */
const SEARCH_INDEX = [
  { title: 'Overview', desc: 'Platform introduction and feature summary', path: '', keywords: ['intro', 'about', 'what is'] },
  { title: 'Getting Started', desc: 'Sign in, create org, add domain, provision mailboxes', path: 'getting-started', keywords: ['setup', 'start', 'sign in', 'domain', 'onboard'] },
  { title: 'Admin Workflows', desc: 'API keys, webhooks, domain export, delivery controls', path: 'admin-workflows', keywords: ['api keys', 'webhooks', 'export', 'relay', 'admin'] },
  { title: 'Mail Client Guide', desc: 'Inbox, folders, search, compose', path: 'mail-client', keywords: ['inbox', 'compose', 'folders', 'search', 'send'] },
  { title: 'Terms of Service', desc: 'Legal terms governing use of Middl Mail', path: 'terms', keywords: ['terms', 'legal', 'conditions'] },
  { title: 'Privacy Policy & POPIA', desc: 'Data protection and POPIA compliance', path: 'privacy', keywords: ['privacy', 'popia', 'data', 'gdpr', 'personal information'] },
]

function SearchModal({ open, onClose }) {
  const [q, setQ] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open) { setQ(''); setTimeout(() => inputRef.current?.focus(), 40) }
  }, [open])
  useEffect(() => {
    const fn = (e) => { if (e.key === 'Escape' && open) onClose() }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [open, onClose])

  const results = useMemo(() => {
    if (!q.trim()) return SEARCH_INDEX
    const lq = q.toLowerCase()
    return SEARCH_INDEX.filter(d =>
      d.title.toLowerCase().includes(lq) ||
      d.desc.toLowerCase().includes(lq) ||
      d.keywords.some(k => k.includes(lq))
    )
  }, [q])

  if (!open) return null
  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center px-4 pt-[12vh]" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
      <div className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-white/[0.08] bg-slate-900/95 shadow-2xl shadow-black/50 backdrop-blur-xl" onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-3 border-b border-white/[0.07] px-4 py-3.5">
          <Ico name="search" className="h-4 w-4 flex-shrink-0 text-slate-500" />
          <input
            ref={inputRef}
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search docs…"
            className="flex-1 bg-transparent text-sm text-white placeholder-slate-500 outline-none"
          />
          <kbd className="rounded border border-white/[0.08] bg-slate-800/60 px-2 py-0.5 font-mono text-[10px] text-slate-600">ESC</kbd>
        </div>
        <div className="max-h-[50vh] overflow-y-auto py-1.5">
          {results.length === 0 ? (
            <div className="px-4 py-10 text-center text-sm text-slate-500">No results for &ldquo;{q}&rdquo;</div>
          ) : results.map(doc => (
            <button
              key={doc.path}
              onClick={() => { onClose(); navigate(`/docs/${doc.path}`) }}
              className="group flex w-full items-center gap-3 px-4 py-2.5 text-left transition hover:bg-white/[0.04]"
            >
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-white/[0.04] transition group-hover:bg-blue-500/10">
                <Ico name="book" className="h-3.5 w-3.5 text-slate-500 transition group-hover:text-blue-400" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm font-medium text-slate-200 transition group-hover:text-white">{doc.title}</p>
                <p className="truncate text-xs text-slate-600">{doc.desc}</p>
              </div>
              <Ico name="chevR" className="h-3.5 w-3.5 flex-shrink-0 text-slate-700 transition group-hover:text-slate-400" />
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ─── Sidebar nav config ─── */
const NAV_GROUPS = [
  {
    section: 'Product',
    items: [
      { label: 'Overview', path: '', icon: 'home' },
      { label: 'Getting Started', path: 'getting-started', icon: 'rocket' },
      { label: 'Mail Client', path: 'mail-client', icon: 'inbox' },
      { label: 'Admin Workflows', path: 'admin-workflows', icon: 'admin' },
    ],
  },
  {
    section: 'Legal',
    items: [
      { label: 'Terms of Service', path: 'terms', icon: 'file' },
      { label: 'Privacy & POPIA', path: 'privacy', icon: 'shield' },
    ],
  },
]

function SidebarNav({ onOpenSearch, onClose }) {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState({})
  const toggle = s => setCollapsed(p => ({ ...p, [s]: !p[s] }))

  return (
    <div className="flex h-full flex-col">
      {/* Search trigger */}
      <div className="px-3 pt-4 pb-2">
        <button
          onClick={onOpenSearch}
          className="flex w-full items-center gap-2.5 rounded-lg border border-white/[0.07] bg-white/[0.02] px-3 py-2 text-xs text-slate-500 transition hover:border-white/[0.12] hover:bg-white/[0.04] hover:text-slate-400"
        >
          <Ico name="search" className="h-3.5 w-3.5 flex-shrink-0" />
          <span className="flex-1 text-left">Search docs…</span>
          <kbd className="rounded border border-white/[0.06] bg-slate-800/50 px-1 py-0.5 font-mono text-[9px] text-slate-600">⌘K</kbd>
        </button>
      </div>

      {/* Nav groups */}
      <nav className="flex-1 overflow-y-auto px-3 pb-6">
        {NAV_GROUPS.map(({ section, items }, gi) => {
          const isCollapsed = collapsed[section]
          return (
            <div key={section} className={gi > 0 ? 'mt-4' : 'mt-2'}>
              <button
                onClick={() => toggle(section)}
                className="group flex w-full items-center gap-2 rounded-md px-2.5 py-1.5 transition hover:bg-white/[0.03]"
              >
                <span className="flex-1 text-left text-[10px] font-semibold uppercase tracking-widest text-slate-500/80">{section}</span>
                <Ico name="chevD" className={`h-3 w-3 text-slate-600 transition-transform duration-150 ${isCollapsed ? '-rotate-90' : ''}`} />
              </button>
              {!isCollapsed && (
                <ul className="mt-1 space-y-0.5">
                  {items.map(({ label, path, icon }) => {
                    const href = `/docs/${path}`
                    const active = path === ''
                      ? location.pathname === '/docs' || location.pathname === '/docs/'
                      : location.pathname.startsWith(href)
                    return (
                      <li key={path}>
                        <NavLink
                          to={href}
                          end={path === ''}
                          onClick={onClose}
                          className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[13px] transition-all duration-150 ${
                            active ? 'bg-blue-500/10 font-medium text-blue-300' : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                          }`}
                        >
                          {active && <span className="absolute left-0 top-1/2 h-4 w-0.5 -translate-y-1/2 rounded-full bg-blue-500" />}
                          <Ico name={icon} className={`h-3.5 w-3.5 flex-shrink-0 transition-colors ${active ? 'text-blue-400' : 'text-slate-600 group-hover:text-slate-400'}`} />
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

      {/* Back to home */}
      <div className="border-t border-white/[0.06] px-3 py-3">
        <Link to="/" className="flex items-center gap-2 rounded-lg px-3 py-2 text-xs text-slate-600 transition hover:bg-white/[0.04] hover:text-slate-300">
          <Ico name="arrowL" className="h-3 w-3" />
          Back to Middl Mail
        </Link>
      </div>
    </div>
  )
}

/* ─── Layout shell ─── */
function DocsLayout({ children, prev, next }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()

  useEffect(() => { setSidebarOpen(false); window.scrollTo(0, 0) }, [location.pathname])

  useEffect(() => {
    const fn = (e) => { if ((e.metaKey || e.ctrlKey) && e.key === 'k') { e.preventDefault(); setSearchOpen(s => !s) } }
    window.addEventListener('keydown', fn)
    return () => window.removeEventListener('keydown', fn)
  }, [])

  return (
    <div className="min-h-screen bg-[#060b17] text-white antialiased">
      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-white/[0.07] bg-[#060b17]/90 backdrop-blur-xl">
        <div className="mx-auto flex h-full max-w-[1400px] items-center gap-3 px-4 sm:px-6">
          <button onClick={() => setSidebarOpen(s => !s)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white lg:hidden" aria-label="Toggle sidebar">
            {sidebarOpen ? <Ico name="x" className="h-5 w-5" /> : <Ico name="menu" className="h-5 w-5" />}
          </button>
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="Middl Mail" className="h-6 w-6" />
            <span className="text-sm font-bold tracking-wide text-white">Middl Mail</span>
          </Link>
          <span className="text-slate-700">/</span>
          <Link to="/docs" className="text-[13px] font-medium text-slate-400 transition hover:text-white">Docs</Link>

          {/* Search bar */}
          <button
            onClick={() => setSearchOpen(true)}
            className="ml-2 hidden items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-sm text-slate-500 transition hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-slate-400 sm:flex"
          >
            <Ico name="search" className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Search docs…</span>
            <kbd className="hidden items-center gap-0.5 rounded border border-white/[0.08] bg-slate-800/60 px-1.5 py-0.5 font-mono text-[10px] text-slate-500 md:flex">⌘K</kbd>
          </button>

          <div className="ml-auto flex items-center gap-2">
            <button onClick={() => setSearchOpen(true)} className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white sm:hidden">
              <Ico name="search" className="h-5 w-5" />
            </button>
            <Link to="/api-docs" className="hidden text-[13px] text-slate-400 transition hover:text-white sm:block">API Docs</Link>
            <Link to="/sign-in" className="rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow shadow-blue-900/40 transition hover:bg-blue-500">
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {/* Mobile overlay */}
      {sidebarOpen && <div className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setSidebarOpen(false)} />}

      {/* Sidebar */}
      <aside className={`fixed top-14 left-0 z-40 h-[calc(100vh-3.5rem)] w-60 overflow-hidden border-r border-white/[0.06] bg-[#060b17]/95 backdrop-blur-xl transition-transform duration-200 lg:translate-x-0 ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        <SidebarNav onOpenSearch={() => { setSidebarOpen(false); setSearchOpen(true) }} onClose={() => setSidebarOpen(false)} />
      </aside>

      {/* Content */}
      <div className="pt-14 lg:pl-60">
        <main className="mx-auto max-w-3xl px-6 py-10 lg:px-12 lg:py-12">
          {children}
          {(prev || next) && (
            <div className="mt-16 grid grid-cols-2 gap-4 border-t border-white/[0.07] pt-8">
              {prev ? (
                <Link to={`/docs/${prev.path}`} className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-slate-900/30 px-5 py-4 transition hover:border-blue-500/20 hover:bg-slate-900/60">
                  <Ico name="arrowL" className="h-4 w-4 flex-shrink-0 text-slate-600 transition group-hover:text-blue-400" />
                  <div>
                    <p className="text-[11px] font-medium uppercase tracking-wider text-slate-600">Previous</p>
                    <p className="text-sm font-medium text-slate-300 transition group-hover:text-white">{prev.label}</p>
                  </div>
                </Link>
              ) : <span />}
              {next ? (
                <Link to={`/docs/${next.path}`} className="group flex items-center justify-end gap-3 rounded-xl border border-white/[0.07] bg-slate-900/30 px-5 py-4 text-right transition hover:border-blue-500/20 hover:bg-slate-900/60">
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

/* ─── Shared content components ─── */
function Callout({ children, type = 'default' }) {
  const s = {
    default: 'border-emerald-500/20 bg-emerald-500/10 text-emerald-200',
    info: 'border-blue-500/20 bg-blue-500/10 text-blue-200',
    warn: 'border-amber-500/20 bg-amber-500/10 text-amber-200',
  }[type]
  return <div className={`my-4 rounded-xl border px-4 py-3 text-sm leading-relaxed ${s}`}>{children}</div>
}

function DocShell({ title, badge, children }) {
  return (
    <article>
      <span className="inline-block rounded-full border border-white/15 bg-white/5 px-2.5 py-0.5 text-[11px] font-medium text-slate-400">{badge}</span>
      <h1 className="mt-4 text-3xl font-bold tracking-tight text-white">{title}</h1>
      <div className="mt-6 border-t border-white/[0.07] pt-6 text-sm leading-relaxed text-slate-300
        [&_a]:text-blue-400 [&_a:hover]:text-blue-300
        [&_code]:rounded [&_code]:bg-slate-800 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:text-[12px] [&_code]:text-slate-200
        [&_h3]:mb-2 [&_h3]:mt-7 [&_h3]:text-base [&_h3]:font-semibold [&_h3]:text-white
        [&_li]:ml-4 [&_li]:list-disc [&_li]:py-0.5
        [&_p]:mb-3
        [&_strong]:font-semibold [&_strong]:text-white
        [&_ul]:mb-3">
        {children}
      </div>
    </article>
  )
}

/* ─── Docs homepage ─── */
const QUICK_CARDS = [
  { icon: 'rocket', label: 'Getting Started', desc: 'Create org, verify domain, provision mailboxes in under 10 minutes.', path: 'getting-started', gradient: 'from-blue-500/15 via-blue-500/5', border: 'border-blue-500/15 hover:border-blue-500/30', iconBg: 'bg-blue-500/15', iconColor: 'text-blue-400' },
  { icon: 'inbox', label: 'Mail Client', desc: 'Threads, folders, search, compose — everything you need daily.', path: 'mail-client', gradient: 'from-cyan-500/15 via-cyan-500/5', border: 'border-cyan-500/15 hover:border-cyan-500/30', iconBg: 'bg-cyan-500/15', iconColor: 'text-cyan-400' },
  { icon: 'admin', label: 'Admin Workflows', desc: 'API keys, webhooks, delivery controls, and domain management.', path: 'admin-workflows', gradient: 'from-indigo-500/15 via-indigo-500/5', border: 'border-indigo-500/15 hover:border-indigo-500/30', iconBg: 'bg-indigo-500/15', iconColor: 'text-indigo-400' },
]

const ALL_DOCS = [
  { icon: 'rocket', label: 'Getting Started', desc: 'Sign in, org setup, domain onboarding', path: 'getting-started' },
  { icon: 'inbox', label: 'Mail Client Guide', desc: 'Inbox, folders, search, compose', path: 'mail-client' },
  { icon: 'admin', label: 'Admin Workflows', desc: 'API keys, webhooks, delivery policy', path: 'admin-workflows' },
  { icon: 'key', label: 'API Reference', desc: 'Full REST API documentation', path: '/api-docs', external: true },
  { icon: 'file', label: 'Terms of Service', desc: 'Legal terms for using Middl Mail', path: 'terms' },
  { icon: 'shield', label: 'Privacy Policy & POPIA', desc: 'Data handling and SA compliance', path: 'privacy' },
]

function Overview() {
  return (
    <article>
      {/* Hero */}
      <div className="relative mb-10">
        <div className="pointer-events-none absolute -left-16 -top-16 h-64 w-64 rounded-full bg-blue-600/[0.06] blur-3xl" />
        <span className="relative mb-4 inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold uppercase tracking-wide text-blue-400">
          <Ico name="book" className="h-3 w-3" />
          Documentation
        </span>
        <h1 className="relative mt-3 text-4xl font-bold leading-tight tracking-tight text-white">
          Welcome to Middl Mail Docs
        </h1>
        <p className="relative mt-3 max-w-2xl text-base leading-relaxed text-slate-400">
          Everything you need to provision mailboxes, manage domains, run daily inbox operations, and integrate with the REST API.
        </p>
      </div>

      {/* What is Middl Mail */}
      <div className="mb-10 rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 sm:p-6">
        <h2 className="mb-3 text-base font-semibold text-white">What is Middl Mail?</h2>
        <div className="space-y-2 text-sm leading-relaxed text-slate-400">
          <p>Middl Mail is an <strong className="text-slate-200">open-source mail operations platform</strong> built for teams that need reliable webmail, domain governance, and automation workflows in one place.</p>
          <p>Built and maintained by <strong className="text-slate-200">{COMPANY}</strong> in South Africa. Source code is on <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="text-blue-400 transition hover:text-blue-300">GitHub</a>.</p>
        </div>
      </div>

      {/* Quick start cards */}
      <div className="mb-10">
        <h2 className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-500">
          <Ico name="rocket" className="h-3.5 w-3.5" />
          Popular guides
        </h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {QUICK_CARDS.map(({ icon, label, desc, path, gradient, border, iconBg, iconColor }) => (
            <Link key={path} to={`/docs/${path}`} className={`group relative rounded-xl border ${border} bg-gradient-to-br ${gradient} p-5 transition-all duration-200`}>
              <div className={`mb-3 flex h-10 w-10 items-center justify-center rounded-xl ${iconBg}`}>
                <Ico name={icon} className={`h-5 w-5 ${iconColor}`} />
              </div>
              <h3 className="mb-1.5 text-sm font-semibold text-white transition group-hover:text-blue-300">{label}</h3>
              <p className="mb-3 text-xs leading-relaxed text-slate-500">{desc}</p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 transition group-hover:text-blue-400">
                Read guide <Ico name="arrowR" className="h-3 w-3 transition-transform group-hover:translate-x-0.5" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* All docs list */}
      <div className="mb-8">
        <h2 className="mb-4 text-xs font-semibold uppercase tracking-wider text-slate-500">All documentation</h2>
        <div className="space-y-2">
          {ALL_DOCS.map(({ icon, label, desc, path, external }) => {
            const href = external ? path : `/docs/${path}`
            const Tag = external ? 'a' : Link
            const extraProps = external ? { href, target: '_blank', rel: 'noopener noreferrer' } : { to: href }
            return (
              <Tag key={path} {...extraProps} className="group flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3.5 transition-all duration-150 hover:border-white/[0.1] hover:bg-white/[0.04]">
                <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-slate-800/60">
                  <Ico name={icon} className="h-4 w-4 text-slate-500 transition group-hover:text-slate-300" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-medium text-slate-200 transition group-hover:text-white">{label}</p>
                  <p className="mt-0.5 text-xs text-slate-500">{desc}</p>
                </div>
                <Ico name="arrowR" className="h-4 w-4 flex-shrink-0 text-slate-700 transition group-hover:text-slate-400" />
              </Tag>
            )
          })}
        </div>
      </div>

      {/* CTA */}
      <div className="relative overflow-hidden rounded-xl border border-blue-500/15 bg-gradient-to-br from-blue-500/[0.07] to-indigo-500/[0.03] p-6 text-center">
        <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(59,130,246,0.08),transparent)]" />
        <h3 className="relative text-lg font-bold text-white">Ready to get started?</h3>
        <p className="relative mt-1 text-sm text-slate-400">Set up your organization in minutes.</p>
        <div className="relative mt-5 flex flex-wrap items-center justify-center gap-3">
          <Link to="/sign-in" className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:bg-blue-500">
            <Ico name="rocket" className="h-3.5 w-3.5" />
            Sign in
          </Link>
          <Link to="/docs/getting-started" className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/5 px-5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10">
            Read the guide
          </Link>
        </div>
      </div>
    </article>
  )
}

/* ─── Content pages ─── */
function GettingStarted() {
  return (
    <DocsLayout prev={null} next={{ path: 'mail-client', label: 'Mail Client Guide' }}>
      <DocShell title="Getting Started" badge="Guide">
        <h3>Prerequisites</h3>
        <ul>
          <li>An account on Middl Mail (email/password or Google OAuth)</li>
          <li>A domain name with DNS management access</li>
        </ul>
        <h3>1 — Sign in</h3>
        <p>Navigate to <code>/sign-in</code>. Enter your email and password, or click <strong>Continue with Google</strong>.</p>
        <h3>2 — Create an organization</h3>
        <p>From the Admin Portal, create your organization workspace. Every domain and mailbox belongs to an organization and is isolated from others.</p>
        <h3>3 — Add a domain</h3>
        <p>Go to <strong>Domains → Add domain</strong> and enter your domain. You will be shown the required DNS records (MX, SPF, DKIM). Add these to your DNS provider and click <strong>Verify</strong>. Verification typically takes under 10 minutes.</p>
        <h3>4 — Create mailboxes</h3>
        <p>Once your domain is verified, go to <strong>Mailboxes → Create</strong> to provision addresses. You can also bulk-import mailboxes via the API using a CSV or JSON payload.</p>
        <h3>5 — Invite team members</h3>
        <p>Go to <strong>Members → Invite</strong> and enter an email address. Assign roles: <code>admin</code>, <code>member</code>, or <code>viewer</code>.</p>
        <h3>6 — Start using mail</h3>
        <p>Open the <strong>Mail Client</strong> at <code>/mail</code>. Your provisioned mailboxes will appear and you can read, reply, compose, and manage folders immediately.</p>
      </DocShell>
    </DocsLayout>
  )
}

function MailClientGuide() {
  return (
    <DocsLayout prev={{ path: 'getting-started', label: 'Getting Started' }} next={{ path: 'admin-workflows', label: 'Admin Workflows' }}>
      <DocShell title="Mail Client Guide" badge="Client">
        <p>The Mail Client is a browser-based webmail interface available at <code>/mail</code>. It requires authentication.</p>
        <h3>Inbox</h3>
        <p>Messages are grouped by thread. Unread messages are highlighted. Click any thread to open the detail view.</p>
        <h3>Folders</h3>
        <p>Standard IMAP folders are available: Inbox, Starred, Sent, Drafts, Archive, and Trash. Custom folders can be created from the folder panel.</p>
        <h3>Search</h3>
        <p>Use <code>⌘K</code> to open the search bar. Search is full-text across subject, sender, and body content.</p>
        <h3>Compose</h3>
        <p>Click <strong>+ Compose</strong> or go to <code>/mail/compose</code>. Messages are sent via the authenticated <code>/v1/mail/send</code> endpoint.</p>
      </DocShell>
    </DocsLayout>
  )
}

function AdminWorkflows() {
  return (
    <DocsLayout prev={{ path: 'mail-client', label: 'Mail Client Guide' }} next={{ path: 'terms', label: 'Terms of Service' }}>
      <DocShell title="Admin Workflows" badge="Admin">
        <h3>API Keys</h3>
        <p>Go to <strong>API Keys → Create</strong> to generate a scoped key. Each key has a defined scope (e.g. <code>mailboxes:write</code>, <code>domains:read</code>, <code>admin:*</code>) and can be revoked at any time. Keys are shown once — copy them immediately.</p>
        <h3>Webhooks</h3>
        <p>Configure webhook endpoints at <strong>Webhooks → Add</strong>. Middl Mail sends a signed <code>POST</code> for events like <code>message.received</code>, <code>mailbox.created</code>, and <code>domain.verified</code>. Each payload includes an <code>X-Middl-Mail-Signature</code> header for verification.</p>
        <h3>Domain export / import</h3>
        <p>Use <strong>Domains → Export</strong> to download a full snapshot of a domain including its mailboxes. Import it under a different organization for migrations or backups. Ownership checks prevent cross-org access.</p>
        <h3>Delivery controls</h3>
        <p>Set per-mailbox or per-domain relay limits, configure autoresponders, and manage blocklists from the Admin Portal. All settings are also available via the <code>/v1</code> REST API.</p>
      </DocShell>
    </DocsLayout>
  )
}

function TermsOfService() {
  return (
    <DocsLayout prev={{ path: 'admin-workflows', label: 'Admin Workflows' }} next={{ path: 'privacy', label: 'Privacy Policy & POPIA' }}>
      <DocShell title="Terms of Service" badge="Legal">
        <p className="text-xs text-slate-500">Last updated: {UPDATED}</p>
        <h3>1. About us</h3>
        <p>Middl Mail is a product of <strong>{COMPANY}</strong>, a company incorporated in the Republic of South Africa. By accessing or using Middl Mail you agree to these Terms of Service.</p>
        <h3>2. Use of the platform</h3>
        <p>You may use Middl Mail only for lawful purposes. You agree not to:</p>
        <ul>
          <li>Use Middl Mail to send unsolicited bulk email (spam)</li>
          <li>Attempt to gain unauthorized access to any system or account</li>
          <li>Use the platform to transmit malicious code, viruses, or harmful content</li>
          <li>Violate any applicable South African or international law</li>
        </ul>
        <h3>3. Your account</h3>
        <p>You are responsible for maintaining the confidentiality of your credentials and for all activity that occurs under your account.</p>
        <h3>4. Open source</h3>
        <p>Middl Mail's source code is available on GitHub under its stated open-source licence. The licence governs use of the source code separately from these Terms.</p>
        <h3>5. Service availability</h3>
        <p>We aim for 99.9% uptime but do not guarantee uninterrupted availability. We are not liable for losses caused by downtime.</p>
        <h3>6. Intellectual property</h3>
        <p>The Middl Mail name, logo, and brand materials are the property of {COMPANY}. The underlying software is open source.</p>
        <h3>7. Limitation of liability</h3>
        <p>To the maximum extent permitted by South African law, {COMPANY} is not liable for indirect, incidental, or consequential damages arising from your use of Middl Mail.</p>
        <h3>8. Governing law</h3>
        <p>These Terms are governed by the laws of the Republic of South Africa. Disputes shall be subject to South African court jurisdiction.</p>
        <h3>9. Changes</h3>
        <p>We may update these Terms from time to time. Continued use of the platform constitutes acceptance of the revised Terms.</p>
        <h3>10. Contact</h3>
        <p>For questions: <a href="mailto:legal@webcrft.co.za">legal@webcrft.co.za</a></p>
      </DocShell>
    </DocsLayout>
  )
}

function PrivacyPolicy() {
  return (
    <DocsLayout prev={{ path: 'terms', label: 'Terms of Service' }} next={null}>
      <DocShell title="Privacy Policy & POPIA" badge="Legal">
        <p className="text-xs text-slate-500">Last updated: {UPDATED}</p>
        <Callout type="info">
          This Privacy Policy applies to Middl Mail, operated by <strong>{COMPANY}</strong>. We are committed to protecting your personal information in accordance with the <strong>Protection of Personal Information Act 4 of 2013 (POPIA)</strong>.
        </Callout>
        <h3>1. Responsible party</h3>
        <p><strong>{COMPANY}</strong> is the responsible party as defined under POPIA.</p>
        <h3>2. Information we collect</h3>
        <ul>
          <li><strong>Account information:</strong> Name and email address via sign-in</li>
          <li><strong>Email content:</strong> Messages, attachments, and folder data in your mailboxes</li>
          <li><strong>Usage data:</strong> IP addresses, browser type, and access timestamps</li>
        </ul>
        <h3>3. POPIA compliance</h3>
        <ul>
          <li>We only collect information that is adequate and not excessive</li>
          <li>We process information lawfully and transparently</li>
          <li>We take reasonable technical measures to secure your information</li>
          <li>We do not retain personal information longer than necessary</li>
          <li>You have the right to access, correct, or delete your personal information</li>
        </ul>
        <h3>4. Data storage</h3>
        <p>Your data is stored on servers in or accessible from South Africa. Where data is transferred outside South Africa, we ensure equivalent protection is in place as required by POPIA section 72.</p>
        <h3>5. Your rights under POPIA</h3>
        <ul>
          <li>Request access to personal information we hold about you</li>
          <li>Request correction or deletion of your personal information</li>
          <li>Object to the processing of your personal information</li>
          <li>Lodge a complaint with the <strong>Information Regulator of South Africa</strong></li>
        </ul>
        <h3>6. Information Regulator</h3>
        <ul>
          <li>Website: <a href="https://www.justice.gov.za/inforeg/" target="_blank" rel="noopener noreferrer">www.justice.gov.za/inforeg</a></li>
          <li>Email: <a href="mailto:inforeg@justice.gov.za">inforeg@justice.gov.za</a></li>
        </ul>
        <h3>7. Contact our Information Officer</h3>
        <p><a href="mailto:privacy@webcrft.co.za">privacy@webcrft.co.za</a></p>
      </DocShell>
    </DocsLayout>
  )
}

/* ─── Root page (Overview wrapped in layout) ─── */
function OverviewPage() {
  return (
    <DocsLayout prev={null} next={{ path: 'getting-started', label: 'Getting Started' }}>
      <Overview />
    </DocsLayout>
  )
}

/* ─── Exported page component ─── */
export function ProductDocsPage() {
  return (
        <Routes>
      <Route path="" element={<OverviewPage />} />
      <Route path="getting-started" element={<GettingStarted />} />
      <Route path="mail-client" element={<MailClientGuide />} />
      <Route path="admin-workflows" element={<AdminWorkflows />} />
      <Route path="terms" element={<TermsOfService />} />
      <Route path="privacy" element={<PrivacyPolicy />} />
          <Route path="*" element={<Navigate to="/docs" replace />} />
        </Routes>
  )
}
