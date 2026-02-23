import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Menu, X, ChevronRight, Sparkles, Hash, Copy, Check,
  Info, Lightbulb, AlertTriangle, ArrowLeft, ArrowRight,
  Search, Command, Rocket, MessageSquare, Globe, ImageIcon,
  BarChart2, FileSearch, Users, CreditCard, Shield, FileText,
  Home, ChevronDown, Layers, BookOpen,
} from 'lucide-react'

function Logo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="26" height="26" className="text-blue-500 shrink-0" aria-hidden="true">
      <path d="M100 20 L170 60 L170 140 L100 180 L30 140 L30 60 Z" fill="currentColor" />
      <path d="M100 40 L100 160 M45 70 L155 130 M155 70 L45 130" fill="none" stroke="white" strokeWidth="12" strokeLinecap="round" />
      <circle cx="100" cy="100" r="20" fill="white" />
    </svg>
  )
}

const allSearchDocs = [
  { icon: Home, title: 'Docs Home', desc: 'Overview and quick links', href: '/docs', keywords: ['home', 'index', 'overview', 'introduction'] },
  { icon: Rocket, title: 'Quick Start', desc: 'Get your first site live in minutes', href: '/docs/getting-started', keywords: ['start', 'setup', 'account', 'sign up', 'organisation'] },
  { icon: MessageSquare, title: 'The AI Chat', desc: 'Build sites through conversation', href: '/docs/chat', keywords: ['chat', 'ai', 'conversation', 'build', 'prompt', 'tools'] },
  { icon: Layers, title: 'Managing Sites', desc: 'Create, preview and publish', href: '/docs/sites', keywords: ['sites', 'create', 'publish', 'manage'] },
  { icon: ImageIcon, title: 'Files & Storage', desc: 'Upload and manage media files', href: '/docs/media', keywords: ['files', 'media', 'upload', 'storage', 'images'] },
  { icon: Globe, title: 'Custom Domains', desc: 'Connect your own domain', href: '/docs/domains', keywords: ['domain', 'dns', 'custom', 'connect'] },
  { icon: FileSearch, title: 'SEO & Site Files', desc: 'Robots, sitemaps and meta', href: '/docs/seo', keywords: ['seo', 'robots', 'sitemap', 'meta'] },
  { icon: BarChart2, title: 'Analytics', desc: 'Track visitors and page views', href: '/docs/analytics', keywords: ['analytics', 'visitors', 'tracking'] },
  { icon: Users, title: 'Team & Organisations', desc: 'Invite members and assign roles', href: '/docs/team', keywords: ['team', 'members', 'roles'] },
  { icon: CreditCard, title: 'Billing & Plans', desc: 'Pricing and payment methods', href: '/docs/billing', keywords: ['billing', 'plans', 'pricing', 'payment'] },
  { icon: Shield, title: 'Privacy Policy', desc: 'How we handle your data', href: '/docs/privacy-policy', keywords: ['privacy', 'data'] },
  { icon: FileText, title: 'Terms of Service', desc: 'Legal terms and conditions', href: '/docs/terms', keywords: ['terms', 'conditions', 'legal'] },
]

function SearchModal({ open, onClose }) {
  const [query, setQuery] = useState('')
  const inputRef = useRef(null)
  const navigate = useNavigate()

  useEffect(() => {
    if (open) {
      setQuery('')
      setTimeout(() => inputRef.current?.focus(), 50)
    }
  }, [open])

  useEffect(() => {
    function handleKey(e) {
      if (e.key === 'Escape' && open) onClose()
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [open, onClose])

  const results = useMemo(() => {
    if (!query.trim()) return allSearchDocs
    const q = query.toLowerCase()
    return allSearchDocs.filter(d =>
      d.title.toLowerCase().includes(q) ||
      d.desc.toLowerCase().includes(q) ||
      d.keywords.some(k => k.includes(q))
    )
  }, [query])

  if (!open) return null

  return (
    <div className="fixed inset-0 z-[100] flex items-start justify-center pt-[12vh] sm:pt-[15vh] px-4" onClick={onClose}>
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm" />
      <div
        className="relative w-full max-w-xl rounded-2xl border border-white/[0.08] bg-slate-900/95 backdrop-blur-xl shadow-2xl shadow-black/40 overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center gap-3 border-b border-white/[0.06] px-4 py-3.5">
          <Search className="h-5 w-5 text-slate-500 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => setQuery(e.target.value)}
            placeholder="Search documentation..."
            className="flex-1 bg-transparent text-sm text-white placeholder:text-slate-500 outline-none"
          />
          <kbd className="hidden sm:flex items-center gap-0.5 rounded-md border border-white/[0.08] bg-slate-800/60 px-2 py-0.5 text-[10px] text-slate-500 font-mono">
            ESC
          </kbd>
        </div>
        <div className="max-h-[50vh] overflow-y-auto overscroll-contain py-1.5 scrollbar-none">
          {results.length === 0 ? (
            <div className="px-4 py-12 text-center">
              <Search className="h-8 w-8 text-slate-700 mx-auto mb-3" />
              <p className="text-sm text-slate-500">No results for &ldquo;{query}&rdquo;</p>
              <p className="text-xs text-slate-600 mt-1">Try a different search term</p>
            </div>
          ) : (
            results.map(doc => {
              const Icon = doc.icon
              return (
                <button
                  key={doc.href}
                  onClick={() => { onClose(); navigate(doc.href) }}
                  className="w-full flex items-center gap-3 px-4 py-2.5 text-left hover:bg-white/[0.04] transition-colors group"
                >
                  <div className="w-8 h-8 rounded-lg bg-white/[0.04] flex items-center justify-center shrink-0 group-hover:bg-blue-500/10 transition-colors">
                    <Icon className="h-4 w-4 text-slate-500 group-hover:text-blue-400 transition-colors" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-slate-200 group-hover:text-white truncate">{doc.title}</p>
                    <p className="text-xs text-slate-600 truncate">{doc.desc}</p>
                  </div>
                  <ChevronRight className="h-3.5 w-3.5 text-slate-700 group-hover:text-slate-400 shrink-0 transition-colors" />
                </button>
              )
            })
          )}
        </div>
      </div>
    </div>
  )
}

const nav = [
  {
    section: 'Getting Started',
    icon: Rocket,
    items: [
      { label: 'Introduction', href: '/docs', icon: Home },
      { label: 'Quick Start', href: '/docs/getting-started', icon: Sparkles },
      { label: 'Custom Domains', href: '/docs/domains', icon: Globe },
    ],
  },
  {
    section: 'Core Features',
    icon: Layers,
    items: [
      { label: 'The AI Chat', href: '/docs/chat', icon: MessageSquare },
      { label: 'Managing Sites', href: '/docs/sites', icon: Layers },
      { label: 'Files & Storage', href: '/docs/media', icon: ImageIcon },
    ],
  },
  {
    section: 'Advanced',
    icon: BookOpen,
    items: [
      { label: 'SEO & Site Files', href: '/docs/seo', icon: FileSearch },
      { label: 'Analytics', href: '/docs/analytics', icon: BarChart2 },
      { label: 'Team & Organisations', href: '/docs/team', icon: Users },
      { label: 'Billing & Plans', href: '/docs/billing', icon: CreditCard },
    ],
  },
  {
    section: 'Legal',
    icon: Shield,
    items: [
      { label: 'Privacy Policy', href: '/docs/privacy-policy', icon: Shield },
      { label: 'Terms of Service', href: '/docs/terms', icon: FileText },
    ],
  },
]

function SidebarNav({ onClose, onOpenSearch }) {
  const location = useLocation()
  const [collapsed, setCollapsed] = useState({})

  const toggle = (section) => setCollapsed(p => ({ ...p, [section]: !p[section] }))

  return (
    <div className="flex flex-col h-full">
      {/* Sidebar search trigger */}
      <div className="px-3 pt-4 pb-2">
        <button
          onClick={onOpenSearch}
          className="w-full flex items-center gap-2.5 rounded-lg border border-white/[0.06] bg-white/[0.02] px-3 py-2 text-xs text-slate-500 transition hover:border-white/[0.1] hover:bg-white/[0.04] hover:text-slate-400"
        >
          <Search className="h-3.5 w-3.5 shrink-0" />
          <span className="flex-1 text-left">Search...</span>
          <kbd className="hidden sm:flex items-center gap-0.5 rounded border border-white/[0.06] bg-slate-800/50 px-1 py-0.5 text-[9px] font-mono text-slate-600">
            <Command className="h-2 w-2" />K
          </kbd>
        </button>
      </div>

      {/* Nav sections */}
      <nav className="flex-1 overflow-y-auto overscroll-contain px-3 pb-6 scrollbar-none">
        {nav.map(({ section, icon: SectionIcon, items }, gi) => {
          const isCollapsed = collapsed[section]
          const hasActive = items.some(i => location.pathname === i.href)
          return (
            <div key={section} className={gi > 0 ? 'mt-4' : 'mt-2'}>
              <button
                onClick={() => toggle(section)}
                className="w-full flex items-center gap-2 px-2.5 py-1.5 rounded-md hover:bg-white/[0.03] transition group"
              >
                <SectionIcon className="h-3.5 w-3.5 text-slate-600 group-hover:text-slate-500 transition-colors shrink-0" />
                <span className="flex-1 text-left text-[11px] font-semibold uppercase tracking-widest text-slate-500/80 group-hover:text-slate-400 transition-colors">
                  {section}
                </span>
                <ChevronDown className={`h-3 w-3 text-slate-600 transition-transform duration-200 ${isCollapsed ? '-rotate-90' : ''}`} />
              </button>
              {!isCollapsed && (
                <ul className="mt-1 space-y-0.5">
                  {items.map(({ label, href, icon: ItemIcon }) => {
                    const active = location.pathname === href
                    return (
                      <li key={href}>
                        <NavLink
                          to={href}
                          onClick={onClose}
                          className={`group relative flex items-center gap-2.5 rounded-lg px-3 py-[7px] text-[13px] transition-all duration-150 ${
                            active
                              ? 'bg-blue-500/10 text-blue-400 font-medium'
                              : 'text-slate-400 hover:bg-white/[0.04] hover:text-slate-200'
                          }`}
                        >
                          {active && (
                            <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-4 rounded-full bg-blue-500" />
                          )}
                          <ItemIcon className={`h-3.5 w-3.5 shrink-0 transition-colors ${active ? 'text-blue-400' : 'text-slate-600 group-hover:text-slate-400'}`} />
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

      {/* Sidebar footer */}
      <div className="border-t border-white/[0.06] px-3 py-3">
        <Link
          to="/"
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-500 hover:text-slate-300 hover:bg-white/[0.04] transition"
        >
          <ArrowLeft className="h-3 w-3" />
          Back to WebCrft
        </Link>
      </div>
    </div>
  )
}

function useScrollSpy(contentRef) {
  const [headings, setHeadings] = useState([])
  const [activeId, setActiveId] = useState('')

  useEffect(() => {
    if (!contentRef.current) return
    const els = contentRef.current.querySelectorAll('h2[id]')
    const items = Array.from(els).map((el) => ({ id: el.id, text: el.textContent }))
    setHeadings(items)
    if (items.length) setActiveId(items[0].id)
  }, [contentRef])

  useEffect(() => {
    if (!headings.length) return
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top)
        if (visible.length) setActiveId(visible[0].target.id)
      },
      { rootMargin: '-80px 0px -60% 0px', threshold: 0 }
    )
    headings.forEach(({ id }) => {
      const el = document.getElementById(id)
      if (el) observer.observe(el)
    })
    return () => observer.disconnect()
  }, [headings])

  return { headings, activeId }
}

function TableOfContents({ headings, activeId }) {
  if (!headings.length) return null
  return (
    <div className="hidden xl:block sticky top-20 w-56 shrink-0 self-start ml-4">
      <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500/80 mb-3 px-3">
        On this page
      </p>
      <nav className="relative">
        <div className="absolute left-0 top-0 bottom-0 w-px bg-white/[0.06]" />
        <ul className="space-y-0.5">
          {headings.map(({ id, text }) => {
            const active = activeId === id
            return (
              <li key={id}>
                <a
                  href={`#${id}`}
                  onClick={(e) => {
                    e.preventDefault()
                    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                  }}
                  className={`relative block pl-3 py-1.5 text-[12.5px] leading-snug transition-colors duration-150 border-l ${
                    active
                      ? 'border-blue-500 text-blue-400 font-medium'
                      : 'border-transparent text-slate-500 hover:text-slate-300 hover:border-slate-600'
                  }`}
                >
                  {text}
                </a>
              </li>
            )
          })}
        </ul>
      </nav>
    </div>
  )
}

export default function DocsLayout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [searchOpen, setSearchOpen] = useState(false)
  const location = useLocation()
  const contentRef = useRef(null)
  const { headings, activeId } = useScrollSpy(contentRef)

  useEffect(() => {
    setSidebarOpen(false)
    window.scrollTo(0, 0)
  }, [location.pathname])

  useEffect(() => {
    function handleKey(e) {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault()
        setSearchOpen(s => !s)
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [])

  return (
    <div className="min-h-screen bg-slate-950 text-white antialiased">
      {/* Top bar */}
      <header className="fixed inset-x-0 top-0 z-50 h-14 border-b border-white/[0.07] bg-slate-950/85 backdrop-blur-xl">
        <div className="flex items-center gap-4 px-4 sm:px-6 w-full max-w-[1440px] mx-auto h-full">
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white transition"
            aria-label="Toggle sidebar"
          >
            {sidebarOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="flex items-center gap-2.5">
            <Logo />
            <span className="text-sm font-bold text-white tracking-tight">WebCrft</span>
          </Link>

          <span className="text-slate-700">/</span>
          <Link to="/docs" className="text-[13px] text-slate-400 font-medium hover:text-white transition">Docs</Link>

          {/* Search trigger */}
          <button
            onClick={() => setSearchOpen(true)}
            className="hidden sm:flex items-center gap-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-1.5 text-sm text-slate-500 transition hover:border-white/[0.12] hover:bg-white/[0.05] hover:text-slate-400 ml-2"
          >
            <Search className="h-3.5 w-3.5" />
            <span className="hidden md:inline">Search...</span>
            <kbd className="hidden md:flex items-center gap-0.5 rounded border border-white/[0.08] bg-slate-800/60 px-1.5 py-0.5 text-[10px] font-mono text-slate-500">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>

          <div className="ml-auto flex items-center gap-3">
            <button
              onClick={() => setSearchOpen(true)}
              className="sm:hidden rounded-lg p-1.5 text-slate-400 hover:bg-white/5 hover:text-white transition"
              aria-label="Search"
            >
              <Search className="h-5 w-5" />
            </button>
            <Link
              to="/"
              className="hidden sm:block text-[13px] text-slate-400 hover:text-white transition"
            >
              Home
            </Link>
            <Link
              to="/sign-up"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-lg shadow-blue-600/20 transition hover:bg-blue-500 hover:shadow-blue-500/30"
            >
              <Sparkles className="h-3 w-3" />
              Get started
            </Link>
          </div>
        </div>
      </header>

      {/* Sidebar overlay (mobile) */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar — fixed on all screens */}
      <aside
        className={`fixed top-14 left-0 z-40 h-[calc(100vh-3.5rem)] w-64 border-r border-white/[0.06] bg-slate-950/95 backdrop-blur-xl overflow-hidden transition-transform duration-200 lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <SidebarNav onClose={() => setSidebarOpen(false)} onOpenSearch={() => { setSidebarOpen(false); setSearchOpen(true) }} />
      </aside>

      {/* Main content — offset for fixed sidebar on lg+ */}
      <div className="pt-14 lg:pl-64">
        <div className="flex max-w-[1176px] mx-auto">
          <main className="flex-1 min-w-0 px-6 py-10 lg:px-12 lg:py-12 max-w-3xl" ref={contentRef}>
            {children}
          </main>

          {/* Right TOC sidebar */}
          <TableOfContents headings={headings} activeId={activeId} />
        </div>
      </div>

      <SearchModal open={searchOpen} onClose={() => setSearchOpen(false)} />
    </div>
  )
}

/* ── Shared doc page components ── */

export function DocHeading({ title, description, badge }) {
  return (
    <div className="mb-10 pb-8 border-b border-white/[0.06] relative">
      <div className="absolute -top-12 -left-12 w-64 h-64 bg-blue-600/[0.04] rounded-full blur-3xl pointer-events-none" />
      {badge && (
        <span className="relative inline-block mb-4 rounded-full bg-blue-500/10 px-3 py-1 text-[11px] font-semibold text-blue-400 tracking-wide uppercase border border-blue-500/15">
          {badge}
        </span>
      )}
      <h1 className="relative text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight leading-tight">{title}</h1>
      {description && (
        <p className="relative text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl">{description}</p>
      )}
    </div>
  )
}

export function DocSection({ title, children, id }) {
  return (
    <section className="mb-12 scroll-mt-20" id={id}>
      <h2 className="group text-xl font-semibold text-white mb-4 flex items-center gap-2">
        {id && (
          <a
            href={`#${id}`}
            className="opacity-0 group-hover:opacity-100 transition-opacity duration-150 text-slate-600 hover:text-blue-400"
            aria-label={`Link to ${title}`}
          >
            <Hash className="h-4 w-4" />
          </a>
        )}
        {title}
      </h2>
      <div className="text-slate-400 text-[15px] leading-relaxed space-y-3">{children}</div>
    </section>
  )
}

export function DocSection3({ title, children, id }) {
  return (
    <section className="mb-6" id={id}>
      <h3 className="text-[15px] font-semibold text-slate-200 mb-3">{title}</h3>
      <div className="text-slate-400 text-[15px] leading-relaxed space-y-3">{children}</div>
    </section>
  )
}

const calloutConfig = {
  info: {
    icon: Info,
    wrapper: 'bg-blue-950/30 border-blue-500/20',
    iconColor: 'text-blue-400',
    text: 'text-blue-200/80',
  },
  tip: {
    icon: Lightbulb,
    wrapper: 'bg-emerald-950/30 border-emerald-500/20',
    iconColor: 'text-emerald-400',
    text: 'text-emerald-200/80',
  },
  warning: {
    icon: AlertTriangle,
    wrapper: 'bg-amber-950/30 border-amber-500/20',
    iconColor: 'text-amber-400',
    text: 'text-amber-200/80',
  },
}

export function Callout({ type = 'info', children }) {
  const cfg = calloutConfig[type]
  const Icon = cfg.icon
  return (
    <div className={`rounded-xl border px-4 py-4 text-sm flex gap-3 my-6 ${cfg.wrapper}`}>
      <Icon className={`h-4 w-4 shrink-0 mt-0.5 ${cfg.iconColor}`} />
      <div className={`leading-relaxed ${cfg.text}`}>{children}</div>
    </div>
  )
}

export function CodeBlock({ children, lang = 'text', title }) {
  const [copied, setCopied] = useState(false)
  const codeRef = useRef(null)

  const handleCopy = useCallback(() => {
    const text = codeRef.current?.textContent || ''
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    })
  }, [])

  return (
    <div className="rounded-xl overflow-hidden border border-white/[0.07] my-5 group/code">
      {title && (
        <div className="bg-slate-800/80 border-b border-white/[0.06] px-4 py-2.5 text-xs font-mono text-slate-400 flex items-center justify-between">
          <span>{title}</span>
          <div className="flex items-center gap-3">
            <span className="text-slate-600">{lang}</span>
          </div>
        </div>
      )}
      <div className="relative">
        <pre className="bg-slate-900/70 p-4 overflow-x-auto text-sm font-mono text-slate-300 leading-relaxed">
          <code ref={codeRef}>{children}</code>
        </pre>
        <button
          onClick={handleCopy}
          className="absolute top-2.5 right-2.5 p-1.5 rounded-md bg-slate-800/80 border border-white/[0.08] text-slate-500 hover:text-white hover:bg-slate-700/80 transition opacity-0 group-hover/code:opacity-100"
          aria-label="Copy code"
        >
          {copied ? <Check className="h-3.5 w-3.5 text-emerald-400" /> : <Copy className="h-3.5 w-3.5" />}
        </button>
      </div>
    </div>
  )
}

export function ImagePlaceholder({ label, aspect = '16/9' }) {
  return (
    <div
      className="w-full my-6 rounded-xl border border-dashed border-white/[0.08] bg-gradient-to-br from-slate-900/60 to-slate-900/30 flex flex-col items-center justify-center gap-2.5 text-slate-500 text-sm"
      style={{ aspectRatio: aspect }}
    >
      <div className="w-10 h-10 rounded-lg bg-slate-800/60 flex items-center justify-center">
        <svg className="w-5 h-5 text-slate-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <rect x="3" y="3" width="18" height="18" rx="2" strokeWidth="1.5" />
          <circle cx="8.5" cy="8.5" r="1.5" strokeWidth="1.5" />
          <path d="M21 15l-5-5L5 21" strokeWidth="1.5" />
        </svg>
      </div>
      <span className="text-xs font-medium text-slate-600">{label}</span>
    </div>
  )
}

export function ToolCard({ name, description, args }) {
  return (
    <div className="rounded-xl border border-white/[0.07] bg-slate-900/40 p-4 mb-3 hover:border-white/[0.12] hover:bg-slate-900/60 transition-colors duration-150">
      <div className="flex items-start gap-3">
        <code className="text-xs bg-blue-500/10 text-blue-300 border border-blue-500/15 rounded-md px-2 py-0.5 font-mono shrink-0 mt-0.5">
          {name}
        </code>
        <p className="text-sm text-slate-300">{description}</p>
      </div>
      {args && (
        <div className="mt-3 pt-3 border-t border-white/[0.05] grid grid-cols-2 gap-x-4 gap-y-2">
          {args.map(({ name: a, desc }) => (
            <div key={a} className="flex gap-2 text-xs">
              <code className="text-slate-500 font-mono shrink-0">{a}</code>
              <span className="text-slate-600">{desc}</span>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export function StepList({ steps }) {
  return (
    <ol className="relative space-y-6 my-6 ml-3.5">
      <div className="absolute left-[13px] top-3 bottom-3 w-px bg-gradient-to-b from-blue-500/30 via-blue-500/10 to-transparent" />
      {steps.map((step, i) => (
        <li key={i} className="relative flex gap-4 pl-4">
          <span className="absolute left-0 flex-none w-7 h-7 rounded-full bg-slate-900 border-2 border-blue-500/30 flex items-center justify-center text-xs font-bold text-blue-400 -translate-x-1/2">
            {i + 1}
          </span>
          <div className="pt-0.5 flex-1">
            {typeof step === 'string' ? (
              <p className="text-slate-300 text-sm">{step}</p>
            ) : (
              <>
                <p className="text-slate-200 font-medium text-sm mb-1">{step.title}</p>
                {step.desc && <p className="text-slate-400 text-sm leading-relaxed">{step.desc}</p>}
              </>
            )}
          </div>
        </li>
      ))}
    </ol>
  )
}

export function DocNav({ prev, next }) {
  return (
    <div className="mt-16 pt-8 border-t border-white/[0.06] grid grid-cols-2 gap-4">
      {prev ? (
        <Link
          to={prev.href}
          className="group flex items-center gap-3 rounded-xl border border-white/[0.07] bg-slate-900/30 px-5 py-4 hover:border-blue-500/20 hover:bg-slate-900/60 transition-all duration-150"
        >
          <ArrowLeft className="h-4 w-4 text-slate-600 group-hover:text-blue-400 transition-colors shrink-0" />
          <div className="min-w-0">
            <p className="text-[11px] text-slate-600 uppercase tracking-wider font-medium">Previous</p>
            <p className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors truncate">{prev.label}</p>
          </div>
        </Link>
      ) : <span />}
      {next ? (
        <Link
          to={next.href}
          className="group flex items-center justify-end gap-3 rounded-xl border border-white/[0.07] bg-slate-900/30 px-5 py-4 hover:border-blue-500/20 hover:bg-slate-900/60 transition-all duration-150 text-right"
        >
          <div className="min-w-0">
            <p className="text-[11px] text-slate-600 uppercase tracking-wider font-medium">Next</p>
            <p className="text-sm font-medium text-slate-300 group-hover:text-white transition-colors truncate">{next.label}</p>
          </div>
          <ArrowRight className="h-4 w-4 text-slate-600 group-hover:text-blue-400 transition-colors shrink-0" />
        </Link>
      ) : <span />}
    </div>
  )
}
