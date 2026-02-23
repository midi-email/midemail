import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../context/auth-context'
import { useLayout } from '../../context/layout-context'
import { api } from '../../lib/api'
import { useCurrency } from '../../lib/currency'
import { NavLink, useNavigate } from 'react-router-dom'
import {
  Globe, Eye, Users, ArrowUpRight, BarChart3, Plus, ArrowRight,
  Sparkles, Send, Loader2, Clock, Search, CheckCircle2, XCircle,
  ShoppingCart, MessageSquare, Zap,
} from 'lucide-react'

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function relativeTime(dateStr) {
  if (!dateStr) return ''
  const diff = Date.now() - new Date(dateStr).getTime()
  const mins = Math.floor(diff / 60000)
  if (mins < 1) return 'just now'
  if (mins < 60) return `${mins}m ago`
  const hrs = Math.floor(mins / 60)
  if (hrs < 24) return `${hrs}h ago`
  const days = Math.floor(hrs / 24)
  if (days < 7) return `${days}d ago`
  return new Date(dateStr).toLocaleDateString('en-ZA', { month: 'short', day: 'numeric' })
}

const PROMPT_CHIPS = [
  'Build a landing page for my restaurant',
  'Create a photography portfolio',
  'Add a testimonials section to my site',
  'Make a pricing page with 3 tiers',
  'Generate a sitemap.xml',
  'Improve my hero headline and CTA',
]

function StatCard({ icon: Icon, value, label, color, bg }) {
  return (
    <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
      <div className={`inline-flex rounded-lg ${bg} p-1.5 mb-3`}>
        <Icon className={`h-4 w-4 ${color}`} />
      </div>
      <p className="text-xl font-bold text-white leading-none">{value}</p>
      <p className="text-xs text-slate-500 mt-1">{label}</p>
    </div>
  )
}

function ActivityItem({ icon: Icon, iconColor, iconBg, title, subtitle, time, to }) {
  const Inner = (
    <div className="flex items-center gap-3 py-2.5">
      <div className={`rounded-lg ${iconBg} p-1.5 shrink-0`}>
        <Icon className={`h-3.5 w-3.5 ${iconColor}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-white truncate">{title}</p>
        <p className="text-[10px] text-slate-600">{subtitle}</p>
      </div>
      <p className="text-[10px] text-slate-700 shrink-0 flex items-center gap-1">
        <Clock className="h-2.5 w-2.5" />
        {relativeTime(time)}
      </p>
    </div>
  )
  if (to) return <NavLink to={to} className="block hover:bg-white/[0.02] transition px-1 rounded-lg">{Inner}</NavLink>
  return <div className="px-1">{Inner}</div>
}

const QUICK_TLDS = ['.com', '.co.za', '.io', '.dev', '.net', '.africa']

function QuickDomainSearch({ token, onChatSearch }) {
  const [query, setQuery] = useState('')
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [searched, setSearched] = useState(false)
  const [registering, setRegistering] = useState(null)
  const navigate = useNavigate()
  const cur = useCurrency()
  const price = (v) => cur.format(v)

  async function search(e, q) {
    e?.preventDefault()
    const term = (q || query).trim()
    if (!term) return
    setLoading(true)
    setSearched(true)
    try {
      const data = await api('/domains/search', { token, params: { q: term } })
      setResults(data)
    } catch (err) { console.error(err) }
    setLoading(false)
  }

  function handleTldClick(tld) {
    const base = query.trim().split('.')[0] || 'mybusiness'
    const q = `${base}${tld}`
    setQuery(q)
    search(null, q)
  }

  async function register(domain) {
    setRegistering(domain)
    try {
      await api('/domains/register', {
        method: 'POST', token,
        body: { domain_name: domain, years: 1 },
      })
      navigate('/admin/domains/list')
    } catch (err) {
      console.error(err)
      alert(err.message || 'Registration failed')
    }
    setRegistering(null)
  }

  const available = results.filter((r) => r.available)
  const taken = results.filter((r) => r.available === false)

  return (
    <div>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2">
          <Globe className="h-4 w-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-white">Find a domain</h2>
        </div>
        <NavLink to="/admin/domains/search" className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-400 transition">
          Full search <ArrowUpRight className="h-3 w-3" />
        </NavLink>
      </div>

      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 space-y-4">
        <form onSubmit={search} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500 pointer-events-none" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search domains... e.g. mybusiness"
              className="w-full rounded-lg border border-white/[0.08] bg-white/[0.03] pl-10 pr-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/30 transition"
            />
          </div>
          <button type="submit" disabled={loading || !query.trim()}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-500 disabled:opacity-40 transition shrink-0">
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            Search
          </button>
        </form>

        {!searched && (
          <div className="flex flex-wrap gap-1.5">
            {QUICK_TLDS.map((tld) => (
              <button key={tld} onClick={() => handleTldClick(tld)}
                className="rounded-full border border-white/[0.06] bg-white/[0.03] px-2.5 py-1 text-[11px] text-slate-400 hover:text-white hover:border-blue-500/30 hover:bg-blue-500/[0.06] transition">
                {tld}
              </button>
            ))}
          </div>
        )}

        {loading && (
          <div className="flex items-center justify-center py-6">
            <Loader2 className="h-4 w-4 animate-spin text-blue-400 mr-2" />
            <span className="text-xs text-slate-400">Checking availability...</span>
          </div>
        )}

        {!loading && searched && results.length > 0 && (
          <div className="space-y-2">
            {available.slice(0, 3).map((r, i) => (
              <div key={r.domain}
                className={`flex items-center justify-between rounded-lg border p-3 transition ${
                  i === 0
                    ? 'border-emerald-500/20 bg-emerald-500/[0.04]'
                    : 'border-white/[0.06] bg-white/[0.02]'
                }`}>
                <div className="flex items-center gap-2.5 min-w-0">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                  <span className="text-sm font-medium text-white truncate">{r.domain}</span>
                  {i === 0 && (
                    <span className="hidden sm:inline-flex items-center gap-0.5 rounded-full bg-emerald-600/20 px-2 py-0.5 text-[9px] font-bold text-emerald-400">
                      <Zap className="h-2.5 w-2.5" /> Best
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-3 shrink-0">
                  <span className="text-xs font-semibold text-white hidden sm:block">
                    {price(r.register_price)}<span className="text-slate-500 font-normal">/yr</span>
                  </span>
                  <button onClick={() => register(r.domain)} disabled={registering === r.domain}
                    className="flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-500 disabled:opacity-40 transition">
                    {registering === r.domain
                      ? <Loader2 className="h-3 w-3 animate-spin" />
                      : <ShoppingCart className="h-3 w-3" />}
                    <span className="sm:hidden">{price(r.register_price)}</span>
                    <span className="hidden sm:inline">Register</span>
                  </button>
                </div>
              </div>
            ))}
            {taken.slice(0, 2).map((r) => (
              <div key={r.domain} className="flex items-center gap-2.5 rounded-lg border border-white/[0.04] bg-white/[0.01] p-2.5 opacity-50">
                <XCircle className="h-3.5 w-3.5 text-red-400/60 shrink-0" />
                <span className="text-xs text-slate-400 truncate line-through decoration-slate-600">{r.domain}</span>
                <span className="text-[10px] text-slate-600 ml-auto shrink-0">Taken</span>
              </div>
            ))}
            {(available.length > 3 || taken.length > 2) && (
              <NavLink to="/admin/domains/search" className="flex items-center justify-center gap-1.5 rounded-lg border border-dashed border-white/[0.08] py-2 text-xs text-slate-500 hover:text-blue-400 hover:border-blue-500/20 transition">
                View all {results.length} results <ArrowRight className="h-3 w-3" />
              </NavLink>
            )}
          </div>
        )}

        {!loading && searched && results.length === 0 && (
          <p className="text-xs text-slate-500 text-center py-3">No results found. Try a different name or extension.</p>
        )}

        <div className="flex items-center gap-2 pt-1 border-t border-white/[0.04]">
          <MessageSquare className="h-3 w-3 text-violet-400 shrink-0" />
          <p className="text-[11px] text-slate-500">
            You can also search &amp; register domains in{' '}
            <button onClick={onChatSearch} className="text-violet-400 hover:text-violet-300 transition underline underline-offset-2">
              AI chat
            </button>
            {' '}&mdash; just ask!
          </p>
        </div>
      </div>
    </div>
  )
}

export default function Home() {
  const { user, profile, session } = useAuth()
  const { setChatOpen, setChatInitialMessage } = useLayout()
  const name = profile?.display_name || user?.email?.split('@')[0] || 'there'
  const greeting = getGreeting()

  const [input, setInput] = useState('')
  const [loading, setLoading] = useState(true)
  const textareaRef = useRef(null)

  const [sites, setSites] = useState([])
  const [stats, setStats] = useState({
    sites: 0, published: 0,
    pageViews: 0, visitors: 0,
  })
  const [recentActivity, setRecentActivity] = useState([])

  useEffect(() => {
    return () => setChatOpen(false)
  }, [])

  useEffect(() => {
    if (!user || !session?.access_token) return
    fetchDashboard()
  }, [user, session?.access_token])

  async function fetchDashboard() {
    try {
      const data = await api('/dashboard', { token: session.access_token })
      setSites(data.sites || [])
      setStats({
        sites: data.stats?.sites ?? 0,
        published: data.stats?.published ?? 0,
        pageViews: data.stats?.page_views ?? 0,
        visitors: data.stats?.visitors ?? 0,
      })
    } catch (err) {
      console.error('Dashboard fetch error:', err)
    } finally {
      setLoading(false)
    }
  }

  function sendMessage(text) {
    const t = (text ?? input).trim()
    if (!t) return
    setChatInitialMessage(t)
    setChatOpen(true)
    setInput('')
    if (textareaRef.current) textareaRef.current.style.height = 'auto'
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage() }
  }

  function handleTextareaChange(e) {
    setInput(e.target.value)
    e.target.style.height = 'auto'
    e.target.style.height = Math.min(e.target.scrollHeight, 160) + 'px'
  }

  const hasSites = !loading && sites.length > 0

  const statCards = [
    { icon: Globe, value: stats.sites, label: 'Sites', color: 'text-blue-400', bg: 'bg-blue-500/10' },
    { icon: Eye, value: stats.pageViews.toLocaleString(), label: 'Page Views (30d)', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
    { icon: Users, value: stats.visitors.toLocaleString(), label: 'Visitors (30d)', color: 'text-violet-400', bg: 'bg-violet-500/10' },
  ]

  return (
    <div className="max-w-3xl mx-auto pb-12 space-y-8">

      {/* Greeting */}
      <div className="pt-2">
        <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
          {greeting},{' '}
          <span className="bg-gradient-to-r from-blue-400 via-violet-400 to-purple-400 bg-clip-text text-transparent">
            {name}
          </span>
        </h1>
        <p className="mt-1.5 text-sm text-slate-500">
          {loading
            ? 'Loading…'
            : hasSites
            ? `${stats.sites} site${stats.sites !== 1 ? 's' : ''} · ${stats.published} published`
            : 'Build your first site with AI — describe what you want below'}
        </p>
      </div>

      {/* AI Composer */}
      <div>
        <div className="relative rounded-2xl border border-white/10 bg-white/[0.025] transition-all duration-200 focus-within:border-violet-500/40 focus-within:shadow-[0_0_0_1px_rgba(139,92,246,0.12),0_4px_24px_rgba(139,92,246,0.08)]">
          <div className="flex items-start gap-3 px-4 pt-4 pb-2">
            <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500/20 to-violet-600/20 text-violet-400">
              <Sparkles className="h-4 w-4" />
            </div>
            <textarea
              ref={textareaRef}
              value={input}
              onChange={handleTextareaChange}
              onKeyDown={handleKeyDown}
              placeholder="Describe a site to build, ask AI to edit, or ask anything…"
              rows={2}
              className="flex-1 resize-none bg-transparent text-sm text-white placeholder-slate-500 outline-none leading-relaxed"
              style={{ minHeight: '48px', maxHeight: '160px' }}
            />
          </div>
          <div className="flex items-center justify-between px-4 pb-3">
            <p className="text-[11px] text-slate-600">
              Press{' '}
              <kbd className="rounded bg-white/5 px-1.5 py-0.5 font-mono text-[10px] text-slate-500">Enter</kbd>{' '}
              to send · opens chat sidebar
            </p>
            <button
              onClick={() => sendMessage()}
              disabled={!input.trim()}
              className="flex items-center gap-2 rounded-xl bg-violet-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="h-3.5 w-3.5" /> Ask AI
            </button>
          </div>
        </div>
        <div className="mt-3 flex flex-wrap gap-2">
          {PROMPT_CHIPS.map((p) => (
            <button key={p} onClick={() => sendMessage(p)} className="rounded-full border border-white/[0.07] bg-white/[0.025] px-3.5 py-1.5 text-xs text-slate-400 transition hover:border-violet-500/30 hover:bg-violet-500/[0.07] hover:text-slate-200">
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Stats */}
      {hasSites && (
        <div className={`grid gap-3 ${statCards.length <= 4 ? 'grid-cols-2 sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-3 lg:grid-cols-4'}`}>
          {statCards.map((s) => <StatCard key={s.label} {...s} />)}
        </div>
      )}

      {/* Domain Search */}
      {session?.access_token && (
        <QuickDomainSearch
          token={session.access_token}
          onChatSearch={() => {
            setChatInitialMessage('Search for a domain name for me')
            setChatOpen(true)
          }}
        />
      )}

      {/* Recent Activity */}
      {recentActivity.length > 0 && (
        <div>
          <h2 className="text-sm font-semibold text-white mb-3">Recent Activity</h2>
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] divide-y divide-white/[0.04] px-3">
            {recentActivity.map((item, i) => (
              <ActivityItem key={i} {...item} />
            ))}
          </div>
        </div>
      )}

      {/* Recent Sites / Empty State */}
      <div>
        {loading ? (
          <div className="flex items-center justify-center h-24">
            <Loader2 className="h-5 w-5 animate-spin text-slate-600" />
          </div>
        ) : hasSites ? (
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-sm font-semibold text-white">Recent Sites</h2>
              <NavLink to="/admin/sites" className="flex items-center gap-1 text-xs text-slate-500 hover:text-blue-400 transition">
                View all <ArrowUpRight className="h-3 w-3" />
              </NavLink>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {sites.slice(0, 6).map((site) => (
                <NavLink key={site.id} to={`/admin/sites/${site.id}`}
                  className="group rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition hover:border-blue-500/20 hover:bg-white/[0.04]">
                  <div className="flex items-start justify-between mb-3">
                    <div className="h-9 w-9 rounded-lg bg-blue-600/15 flex items-center justify-center">
                      <Globe className="h-4 w-4 text-blue-400" />
                    </div>
                    <span className={`h-2 w-2 rounded-full mt-1 shrink-0 ${site.status === 'published' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                  </div>
                  <p className="text-sm font-medium text-white group-hover:text-blue-400 transition truncate">{site.name}</p>
                  <p className="text-[11px] text-slate-600 font-mono mt-0.5 truncate">/{site.slug}</p>
                  <p className="text-[10px] text-slate-700 mt-2.5 flex items-center gap-1">
                    <Clock className="h-2.5 w-2.5" />{relativeTime(site.updated_at)}
                  </p>
                </NavLink>
              ))}
            </div>
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-white/[0.08] bg-white/[0.01] p-10 text-center">
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-400">
              <Globe className="h-7 w-7" />
            </div>
            <h3 className="text-base font-semibold text-white mb-1.5">No sites yet</h3>
            <p className="text-sm text-slate-500 max-w-xs mx-auto mb-6">
              Describe the website you want to build above and AI will create it for you in seconds.
            </p>
            <NavLink to="/admin/sites" className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700">
              <Plus className="h-4 w-4" /> Create your first site
            </NavLink>
          </div>
        )}
      </div>

      {/* Quick Actions — only when user has sites */}
      {hasSites && (
        <div className="grid gap-3 grid-cols-1 sm:grid-cols-2">
          <NavLink to="/admin/sites" className="group flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition hover:border-blue-500/20 hover:bg-blue-500/[0.04]">
            <div className="rounded-xl bg-blue-500/10 p-3 text-blue-400 transition group-hover:bg-blue-500/20 shrink-0"><Plus className="h-5 w-5" /></div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">New Site</p>
              <p className="text-xs text-slate-600 mt-0.5">Create via AI or from scratch</p>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 text-slate-600 transition group-hover:text-blue-400 group-hover:translate-x-0.5 shrink-0" />
          </NavLink>

          <NavLink to="/admin/analytics" className="group flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition hover:border-emerald-500/20 hover:bg-emerald-500/[0.04]">
            <div className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400 transition group-hover:bg-emerald-500/20 shrink-0"><BarChart3 className="h-5 w-5" /></div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-white">Analytics</p>
              <p className="text-xs text-slate-600 mt-0.5">Views, visitors & performance</p>
            </div>
            <ArrowRight className="ml-auto h-4 w-4 text-slate-600 transition group-hover:text-emerald-400 group-hover:translate-x-0.5 shrink-0" />
          </NavLink>
        </div>
      )}
    </div>
  )
}
