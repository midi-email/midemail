import { useState, useEffect } from 'react'
import { useLocation, useNavigate, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import {
  useCurrency, formatPrice, POPULAR_CURRENCIES,
  getCurrencyName, getFlag,
} from '../../lib/currency'
import {
  Globe, Search, Loader2, Plus, X, Trash2, Edit, Eye, ChevronLeft,
  CheckCircle2, XCircle, Clock, AlertTriangle, Lock, Unlock,
  RefreshCw, ArrowRight, ExternalLink, Shield, Settings, Copy,
  ChevronRight, Mail, Phone, MapPin, Users, Sparkles, ShoppingCart,
  Zap, TrendingUp, ChevronDown,
} from 'lucide-react'

function StatusBadge({ status }) {
  const colors = {
    active: 'bg-emerald-500/10 text-emerald-400',
    pending_create: 'bg-amber-500/10 text-amber-400',
    pending_transfer_in: 'bg-blue-500/10 text-blue-400',
    pending_transfer_out: 'bg-violet-500/10 text-violet-400',
    expired: 'bg-red-500/10 text-red-400',
    redemption: 'bg-red-500/10 text-red-400',
    suspended: 'bg-slate-500/10 text-slate-400',
    pending_delete: 'bg-red-500/10 text-red-400',
    deleted: 'bg-slate-500/10 text-slate-400',
    completed: 'bg-emerald-500/10 text-emerald-400',
    processing: 'bg-amber-500/10 text-amber-400',
    pending: 'bg-amber-500/10 text-amber-400',
    failed: 'bg-red-500/10 text-red-400',
  }
  return (
    <span className={`inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium ${colors[status] || 'bg-slate-500/10 text-slate-400'}`}>
      {(status || '').replace(/_/g, ' ')}
    </span>
  )
}

function daysUntil(date) {
  if (!date) return null
  const d = Math.ceil((new Date(date) - new Date()) / 86400000)
  return d
}


// ═══════════════════════════════════════════════════════════════════════
// DOMAIN SEARCH
// ═══════════════════════════════════════════════════════════════════════

const TLD_GROUPS = [
  {
    label: 'Popular',
    icon: '🌍',
    tlds: ['.com', '.net', '.org', '.io', '.dev', '.co', '.app', '.me'],
  },
  {
    label: 'Uniquely African',
    icon: '🇿🇦',
    tlds: ['.co.za', '.org.za', '.africa', '.capetown', '.durban', '.joburg'],
  },
  {
    label: 'Business',
    icon: '💼',
    tlds: ['.store', '.shop', '.online', '.xyz', '.tech', '.site'],
  },
]

function CurrencySelector({ currency, setCurrency }) {
  const [open, setOpen] = useState(false)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-1.5 rounded-lg border border-white/[0.08] bg-white/[0.03] px-3 py-2 text-sm text-slate-300 hover:bg-white/[0.06] hover:text-white transition"
      >
        <span>{getFlag(currency)}</span>
        <span className="font-medium">{currency}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute right-0 top-full mt-1 z-50 w-56 max-h-72 overflow-y-auto rounded-xl border border-white/10 bg-slate-900 shadow-2xl py-1">
            {POPULAR_CURRENCIES.map((c) => (
              <button
                key={c}
                onClick={() => { setCurrency(c); setOpen(false) }}
                className={`flex items-center gap-2.5 w-full px-3 py-2 text-sm transition hover:bg-white/[0.05] ${
                  c === currency ? 'text-blue-400 bg-blue-500/[0.06]' : 'text-slate-300'
                }`}
              >
                <span className="text-base">{getFlag(c)}</span>
                <span className="font-medium">{c}</span>
                <span className="text-[11px] text-slate-500 truncate">{getCurrencyName(c)}</span>
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

function DomainSearch({ token, cur }) {
  const location = useLocation()
  const urlQ = new URLSearchParams(location.search).get('q') || ''
  const [query, setQuery] = useState(urlQ)
  const [results, setResults] = useState([])
  const [loading, setLoading] = useState(false)
  const [registering, setRegistering] = useState(null)
  const [searched, setSearched] = useState(false)
  const [didAutoSearch, setDidAutoSearch] = useState(false)
  const navigate = useNavigate()
  const price = (v) => cur.format(v)

  useEffect(() => {
    if (urlQ && !didAutoSearch) {
      setDidAutoSearch(true)
      search(null, urlQ)
    }
  }, [urlQ])

  async function search(e, q) {
    e?.preventDefault()
    const term = (q || query).trim()
    if (!term) return
    setLoading(true)
    setSearched(true)
    try {
      const data = await api('/domains/search', { token, params: { q: term } })
      setResults(data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  function handleTldClick(tld) {
    const base = query.trim().split('.')[0] || 'mybusiness'
    const q = `${base}${tld}`
    setQuery(q)
    search(null, q)
  }

  function handleGroupSearch(group) {
    const base = query.trim().split('.')[0] || 'mybusiness'
    const q = `${base}${group.tlds[0]}`
    setQuery(q)
    search(null, q)
  }

  async function register(domain, tld) {
    setRegistering(domain)
    try {
      await api('/domains/register', {
        method: 'POST', token,
        body: { domain_name: domain, years: 1 },
      })
      navigate('/admin/domains/list')
    } catch (e) {
      console.error(e)
      alert(e.message || 'Registration failed')
    }
    setRegistering(null)
  }

  const available = results.filter((r) => r.available && !r.price_capped)
  const capped = results.filter((r) => r.available && r.price_capped)
  const taken = results.filter((r) => r.available === false)
  const unknown = results.filter((r) => r.available === null)
  const searchedTlds = new Set(results.map((r) => r.tld))
  const suggestGroups = TLD_GROUPS.filter((g) => g.tlds.some((t) => !searchedTlds.has(t)))

  return (
    <div className="space-y-8">
      {/* Hero */}
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-blue-600/[0.08] via-violet-600/[0.05] to-transparent p-8 sm:p-10">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.08),transparent_60%)]" />
        <div className="absolute top-4 right-4 opacity-[0.04]">
          <Globe className="h-48 w-48" strokeWidth={0.5} />
        </div>

        <div className="relative">
          <div className="flex items-center gap-2 mb-3">
            <div className="flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1">
              <Sparkles className="h-3.5 w-3.5 text-blue-400" />
              <span className="text-[11px] font-medium text-blue-400">Find your perfect domain</span>
            </div>
          </div>

          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-2">
            Claim your corner of the internet
          </h2>
          <p className="text-sm sm:text-base text-slate-400 max-w-lg mb-6">
            Search hundreds of extensions, register instantly, and manage everything — DNS, privacy, auto-renew — from one place.
          </p>

          {/* Search bar */}
          <form onSubmit={search} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1 group">
              <div className="absolute -inset-px rounded-xl bg-gradient-to-r from-blue-500/20 via-violet-500/20 to-blue-500/20 opacity-0 group-focus-within:opacity-100 transition-opacity" />
              <div className="relative flex items-center">
                <Globe className="absolute left-4 h-5 w-5 text-slate-500 pointer-events-none" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Type a domain name... e.g. mybusiness"
                  className="w-full rounded-xl border border-white/[0.08] bg-slate-900/80 backdrop-blur pl-12 pr-4 py-4 text-[15px] text-white placeholder-slate-500 outline-none focus:border-blue-500/30 transition"
                />
              </div>
            </div>
            <button type="submit" disabled={loading || !query.trim()}
              className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-4 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition shrink-0 shadow-lg shadow-blue-600/20 hover:shadow-blue-500/30">
              {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
              Search Domains
            </button>
          </form>

          {/* TLD suggestions + currency selector */}
          <div className="mt-5 flex flex-col sm:flex-row sm:items-start gap-4">
            <div className="flex-1 space-y-3">
              {TLD_GROUPS.map((group) => (
                <div key={group.label} className="flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-500 mr-1">
                    <span className="text-sm">{group.icon}</span> {group.label}:
                  </span>
                  {group.tlds.map((tld) => (
                    <button key={tld} onClick={() => handleTldClick(tld)}
                      className="rounded-full border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-[12px] text-slate-400 hover:text-white hover:border-blue-500/30 hover:bg-blue-500/[0.06] transition">
                      {tld}
                    </button>
                  ))}
                </div>
              ))}
            </div>
            <CurrencySelector currency={cur.currency} setCurrency={cur.setCurrency} />
          </div>
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-16">
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-blue-500/20 animate-ping" />
            <div className="relative h-12 w-12 rounded-full bg-blue-600/20 flex items-center justify-center">
              <Loader2 className="h-5 w-5 animate-spin text-blue-400" />
            </div>
          </div>
          <p className="text-sm text-slate-400 mt-4">Checking availability across registries...</p>
        </div>
      )}

      {/* Results */}
      {!loading && results.length > 0 && (
        <div className="space-y-6">
          {/* Available domains */}
          {available.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <CheckCircle2 className="h-4 w-4 text-emerald-400" />
                <h3 className="text-sm font-semibold text-emerald-400">{available.length} Available</h3>
              </div>
              <div className="grid gap-3">
                {available.map((r, i) => (
                  <div key={r.domain}
                    className={`group relative flex items-center justify-between rounded-xl border p-4 sm:p-5 transition ${
                      i === 0
                        ? 'border-emerald-500/25 bg-gradient-to-r from-emerald-500/[0.06] to-transparent hover:border-emerald-500/40'
                        : 'border-emerald-500/10 bg-emerald-500/[0.02] hover:border-emerald-500/25'
                    }`}
                  >
                    {i === 0 && (
                      <div className="absolute -top-2.5 left-4">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-600 px-2.5 py-0.5 text-[10px] font-bold text-white shadow-lg shadow-emerald-600/30">
                          <Zap className="h-3 w-3" /> Best Match
                        </span>
                      </div>
                    )}

                    <div className="flex items-center gap-4 min-w-0">
                      <div className={`h-11 w-11 rounded-xl flex items-center justify-center shrink-0 ${
                        i === 0 ? 'bg-emerald-500/15' : 'bg-emerald-500/10'
                      }`}>
                        <Globe className={`h-5 w-5 ${i === 0 ? 'text-emerald-400' : 'text-emerald-500/70'}`} />
                      </div>
                      <div className="min-w-0">
                        <p className={`font-semibold text-white truncate ${i === 0 ? 'text-base' : 'text-sm'}`}>{r.domain}</p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className="inline-flex items-center gap-1 text-[11px] text-emerald-400/80">
                            <CheckCircle2 className="h-3 w-3" /> Available
                          </span>
                          {r.premium && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/10 px-2 py-0.5 text-[10px] text-amber-400 font-medium">
                              <Sparkles className="h-2.5 w-2.5" /> Premium
                            </span>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4 shrink-0">
                      <div className="text-right hidden sm:block">
                        <p className={`font-bold text-white ${i === 0 ? 'text-lg' : 'text-sm'}`}>
                          {price(r.register_price)}
                          <span className="text-slate-500 font-normal text-xs">/yr</span>
                        </p>
                        <p className="text-[10px] text-slate-600">then {price(r.renew_price)}/yr</p>
                      </div>
                      <button
                        onClick={() => register(r.domain, r.tld)}
                        disabled={registering === r.domain}
                        className={`flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold text-white transition ${
                          i === 0
                            ? 'bg-emerald-600 hover:bg-emerald-500 shadow-lg shadow-emerald-600/25'
                            : 'bg-emerald-600/80 hover:bg-emerald-600'
                        } disabled:opacity-40`}
                      >
                        {registering === r.domain ? (
                          <Loader2 className="h-3.5 w-3.5 animate-spin" />
                        ) : (
                          <ShoppingCart className="h-3.5 w-3.5" />
                        )}
                        <span className="sm:hidden">{price(r.register_price)}</span>
                        <span className="hidden sm:inline">Register</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Price-capped domains */}
          {capped.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <AlertTriangle className="h-4 w-4 text-amber-400" />
                <h3 className="text-sm font-semibold text-amber-400">{capped.length} Exceeds Price Limit</h3>
              </div>
              <div className="grid gap-2">
                {capped.map((r) => (
                  <div key={r.domain}
                    className="flex items-center justify-between rounded-xl border border-amber-500/10 bg-amber-500/[0.02] p-4 opacity-75"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-10 w-10 rounded-xl bg-amber-500/10 flex items-center justify-center shrink-0">
                        <Globe className="h-5 w-5 text-amber-500/70" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium text-white truncate">{r.domain}</p>
                        <span className="text-[11px] text-amber-400/80">Available but exceeds max purchase price</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-slate-400 line-through">
                        {price(r.register_price)}<span className="text-xs font-normal">/yr</span>
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Taken domains */}
          {taken.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <XCircle className="h-4 w-4 text-slate-500" />
                <h3 className="text-sm font-medium text-slate-500">{taken.length} Taken</h3>
              </div>
              <div className="grid gap-2">
                {taken.map((r) => (
                  <div key={r.domain}
                    className="flex items-center justify-between rounded-xl border border-white/[0.04] bg-white/[0.01] p-3 sm:p-4 opacity-60"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <XCircle className="h-4 w-4 text-red-400/50 shrink-0" />
                      <p className="text-sm text-slate-400 truncate line-through decoration-slate-600">{r.domain}</p>
                    </div>
                    <span className="text-[11px] text-slate-600 shrink-0">Unavailable</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Upsell */}
          {available.length > 0 && (
            <div className="flex items-start gap-3 rounded-xl border border-blue-500/10 bg-blue-500/[0.03] p-4">
              <TrendingUp className="h-5 w-5 text-blue-400 shrink-0 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-white">Pro tip: Register multiple extensions</p>
                <p className="text-xs text-slate-400 mt-0.5">
                  Protect your brand by securing .com, .co.za, and .net together. Customers won't land on someone else's site.
                </p>
              </div>
            </div>
          )}

          {/* Suggested domain groups */}
          {suggestGroups.length > 0 && (
            <div>
              <div className="flex items-center gap-2 mb-3">
                <Search className="h-4 w-4 text-slate-500" />
                <h3 className="text-sm font-medium text-slate-400">Also search these extensions</h3>
              </div>
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {suggestGroups.map((group) => {
                  const base = query.trim().split('.')[0] || 'mybusiness'
                  const unsearched = group.tlds.filter((t) => !searchedTlds.has(t))
                  if (unsearched.length === 0) return null
                  return (
                    <div key={group.label}
                      className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 transition hover:border-blue-500/20 cursor-pointer"
                      onClick={() => handleGroupSearch(group)}
                    >
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-lg">{group.icon}</span>
                        <span className="text-sm font-semibold text-white">{group.label}</span>
                      </div>
                      <div className="flex flex-wrap gap-1.5">
                        {unsearched.map((tld) => (
                          <button key={tld}
                            onClick={(e) => { e.stopPropagation(); handleTldClick(tld) }}
                            className="rounded-full bg-white/[0.04] px-2.5 py-0.5 text-[11px] font-medium text-slate-400 hover:bg-white/[0.08] hover:text-white transition"
                          >
                            {base}{tld}
                          </button>
                        ))}
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Empty state — before first search */}
      {!loading && !searched && results.length === 0 && (
        <div className="space-y-6">
          {/* Feature cards */}
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { icon: Globe, title: 'Hundreds of TLDs', desc: '.com, .co.za, .io, .dev, .net and more — all in one place.' },
              { icon: Shield, title: 'WHOIS Privacy', desc: 'Keep your personal details hidden from public WHOIS lookups.' },
              { icon: Zap, title: 'Instant Setup', desc: 'Register and start using your domain in seconds. DNS managed for you.' },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 hover:border-blue-500/20 transition">
                <div className="h-9 w-9 rounded-lg bg-blue-600/10 flex items-center justify-center mb-3">
                  <f.icon className="h-4.5 w-4.5 text-blue-400" />
                </div>
                <h4 className="text-sm font-semibold text-white mb-1">{f.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>

          {/* African domains */}
          <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 hover:border-blue-500/20 transition">
            <div className="flex items-center gap-2.5 mb-3">
              <span className="text-xl">🇿🇦</span>
              <div>
                <h4 className="text-sm font-semibold text-white">Uniquely African</h4>
                <p className="text-xs text-slate-500">Go local with South African and African domain extensions</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-2">
              {['.co.za', '.org.za', '.africa', '.capetown', '.durban', '.joburg'].map((tld) => (
                <button key={tld} onClick={() => handleTldClick(tld)}
                  className="rounded-full border border-white/[0.06] bg-white/[0.03] px-3 py-1 text-[12px] text-slate-400 hover:text-white hover:border-blue-500/30 hover:bg-blue-500/[0.06] transition">
                  {tld}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Empty state — searched but no results */}
      {!loading && searched && results.length === 0 && (
        <div className="rounded-2xl border border-dashed border-white/[0.08] p-12 text-center">
          <div className="mx-auto h-14 w-14 rounded-2xl bg-slate-800/50 flex items-center justify-center mb-4">
            <Globe className="h-7 w-7 text-slate-600" />
          </div>
          <h3 className="text-base font-semibold text-white mb-1">No results found</h3>
          <p className="text-sm text-slate-500 max-w-sm mx-auto">
            We couldn't find pricing for that TLD. Try a different extension or check back later.
          </p>
        </div>
      )}
    </div>
  )
}


// ═══════════════════════════════════════════════════════════════════════
// DOMAIN LIST
// ═══════════════════════════════════════════════════════════════════════

function DomainList({ token, cur }) {
  const [domains, setDomains] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const data = await api('/domains/list', { token })
      setDomains(data)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  if (selected) {
    return <DomainDetail domainId={selected} token={token} cur={cur} onBack={() => { setSelected(null); load() }} />
  }

  const filtered = domains.filter((d) => !search || d.name.toLowerCase().includes(search.toLowerCase()))

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-500" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Filter domains..."
            className="w-full rounded-lg border border-white/10 bg-white/[0.03] pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/40" />
        </div>
        <span className="text-xs text-slate-500 shrink-0">{domains.length} domain{domains.length !== 1 ? 's' : ''}</span>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-slate-600" /></div>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/[0.08] p-10 text-center">
          <Globe className="mx-auto h-8 w-8 text-slate-600 mb-3" />
          <p className="text-sm text-slate-500">{domains.length === 0 ? 'No domains yet' : 'No domains match your filter'}</p>
        </div>
      ) : (
        <div className="space-y-2">
          {filtered.map((d) => {
            const days = daysUntil(d.expires_at)
            const expiring = days !== null && days <= 30 && days > 0
            return (
              <div key={d.id}
                onClick={() => setSelected(d.id)}
                className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-4 hover:border-blue-500/20 transition cursor-pointer"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <div className={`h-10 w-10 rounded-lg flex items-center justify-center shrink-0 ${
                    d.status === 'active' ? 'bg-emerald-600/15' : 'bg-slate-600/15'
                  }`}>
                    <Globe className={`h-5 w-5 ${d.status === 'active' ? 'text-emerald-400' : 'text-slate-400'}`} />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">{d.name}</p>
                    <div className="flex items-center gap-2 mt-0.5">
                      <StatusBadge status={d.status} />
                      {d.auto_renew && <span className="text-[10px] text-blue-400 flex items-center gap-0.5"><RefreshCw className="h-3 w-3" /> Auto</span>}
                      {d.locked && <span className="text-[10px] text-amber-400 flex items-center gap-0.5"><Lock className="h-3 w-3" /> Locked</span>}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4 shrink-0">
                  {d.expires_at && (
                    <div className="text-right">
                      <p className={`text-xs ${expiring ? 'text-amber-400' : 'text-slate-400'}`}>
                        {expiring && <AlertTriangle className="h-3 w-3 inline mr-1" />}
                        Expires {new Date(d.expires_at).toLocaleDateString('en-ZA', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                      {days !== null && <p className="text-[10px] text-slate-600">{days} days</p>}
                    </div>
                  )}
                  <ChevronRight className="h-4 w-4 text-slate-600" />
                </div>
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}


// ═══════════════════════════════════════════════════════════════════════
// DOMAIN DETAIL (DNS, settings, events, transfer)
// ═══════════════════════════════════════════════════════════════════════

function DomainDetail({ domainId, token, cur, onBack }) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('dns')
  const [syncing, setSyncing] = useState(false)

  useEffect(() => { load() }, [domainId])

  async function load() {
    setLoading(true)
    try {
      const d = await api(`/domains/detail/${domainId}`, { token })
      setData(d)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  async function toggleLock() {
    try {
      await api(`/domains/lock/${domainId}`, { method: 'PUT', token, body: { locked: !data.domain.locked } })
      load()
    } catch (e) { console.error(e) }
  }

  async function toggleAutoRenew() {
    try {
      await api(`/domains/auto-renew/${domainId}`, { method: 'PUT', token, body: { auto_renew: !data.domain.auto_renew } })
      load()
    } catch (e) { console.error(e) }
  }

  async function syncDomain() {
    setSyncing(true)
    try {
      await api(`/domains/sync/${domainId}`, { method: 'POST', token })
      load()
    } catch (e) { console.error(e) }
    setSyncing(false)
  }

  if (loading || !data) return <div className="flex justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-slate-600" /></div>

  const d = data.domain
  const days = daysUntil(d.expires_at)
  const tabs = [
    { id: 'dns', label: 'DNS Records' },
    { id: 'settings', label: 'Settings' },
    { id: 'events', label: 'Activity' },
    { id: 'transfer', label: 'Transfer' },
  ]

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <button onClick={onBack} className="flex items-center gap-1 text-sm text-slate-400 hover:text-white transition">
          <ChevronLeft className="h-4 w-4" /> Back
        </button>
      </div>

      {/* Header card */}
      <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-white">{d.name}</h2>
            <div className="flex items-center gap-2 mt-1">
              <StatusBadge status={d.status} />
              {d.registry_name && <span className="text-[11px] text-slate-500">via {d.registry_name} ({d.protocol})</span>}
            </div>
          </div>
          <button onClick={syncDomain} disabled={syncing}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-1.5 text-xs text-slate-400 hover:text-white transition disabled:opacity-40">
            <RefreshCw className={`h-3.5 w-3.5 ${syncing ? 'animate-spin' : ''}`} /> Sync
          </button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="text-[11px] text-slate-500 mb-1">Expires</p>
            <p className={`text-sm font-medium ${days !== null && days <= 30 ? 'text-amber-400' : 'text-white'}`}>
              {d.expires_at ? new Date(d.expires_at).toLocaleDateString('en-ZA') : '—'}
            </p>
            {days !== null && <p className="text-[10px] text-slate-600">{days} days</p>}
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 cursor-pointer hover:border-blue-500/20 transition" onClick={toggleAutoRenew}>
            <p className="text-[11px] text-slate-500 mb-1">Auto-Renew</p>
            <p className={`text-sm font-medium flex items-center gap-1 ${d.auto_renew ? 'text-emerald-400' : 'text-slate-400'}`}>
              <RefreshCw className="h-3.5 w-3.5" /> {d.auto_renew ? 'On' : 'Off'}
            </p>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3 cursor-pointer hover:border-blue-500/20 transition" onClick={toggleLock}>
            <p className="text-[11px] text-slate-500 mb-1">Transfer Lock</p>
            <p className={`text-sm font-medium flex items-center gap-1 ${d.locked ? 'text-amber-400' : 'text-slate-400'}`}>
              {d.locked ? <Lock className="h-3.5 w-3.5" /> : <Unlock className="h-3.5 w-3.5" />}
              {d.locked ? 'Locked' : 'Unlocked'}
            </p>
          </div>
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-3">
            <p className="text-[11px] text-slate-500 mb-1">DNS</p>
            <p className="text-sm font-medium text-white">{d.dns_managed ? 'Managed' : 'External'}</p>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/[0.06] overflow-x-auto">
        {tabs.map((t) => (
          <button key={t.id} onClick={() => setTab(t.id)}
            className={`px-4 py-2.5 text-sm font-medium border-b-2 transition whitespace-nowrap ${
              tab === t.id ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-500 hover:text-white'
            }`}
          >{t.label}</button>
        ))}
      </div>

      {tab === 'dns' && <DNSTab domainId={domainId} records={data.dns_records} token={token} onUpdate={load} />}
      {tab === 'settings' && <SettingsTab domain={d} token={token} onUpdate={load} />}
      {tab === 'events' && <EventsTab events={data.events} />}
      {tab === 'transfer' && <TransferTab domain={d} token={token} cur={cur} onUpdate={load} />}
    </div>
  )
}


// ── DNS Records Tab ──

function DNSTab({ domainId, records, token, onUpdate }) {
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({ record_type: 'A', name: '@', value: '', ttl: 3600, priority: '' })

  async function save() {
    setSaving(true)
    try {
      const body = { ...form, ttl: parseInt(form.ttl) || 3600 }
      if (form.priority) body.priority = parseInt(form.priority)
      else delete body.priority

      if (modal === 'create') {
        await api(`/domains/dns/${domainId}`, { method: 'POST', body, token })
      } else {
        await api(`/domains/dns/${domainId}/${modal}`, { method: 'PUT', body, token })
      }
      setModal(null)
      onUpdate()
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  async function remove(id) {
    if (!confirm('Delete this DNS record?')) return
    try {
      await api(`/domains/dns/${domainId}/${id}`, { method: 'DELETE', token })
      onUpdate()
    } catch (e) { console.error(e) }
  }

  function openCreate() {
    setForm({ record_type: 'A', name: '@', value: '', ttl: 3600, priority: '' })
    setModal('create')
  }

  function openEdit(r) {
    setForm({ record_type: r.record_type, name: r.name, value: r.value, ttl: r.ttl, priority: r.priority || '' })
    setModal(r.id)
  }

  const typeColors = {
    A: 'text-blue-400 bg-blue-500/10', AAAA: 'text-blue-400 bg-blue-500/10',
    CNAME: 'text-violet-400 bg-violet-500/10', MX: 'text-amber-400 bg-amber-500/10',
    TXT: 'text-emerald-400 bg-emerald-500/10', NS: 'text-cyan-400 bg-cyan-500/10',
    SRV: 'text-pink-400 bg-pink-500/10', CAA: 'text-orange-400 bg-orange-500/10',
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{records.length} record{records.length !== 1 ? 's' : ''}</p>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition">
          <Plus className="h-4 w-4" /> Add Record
        </button>
      </div>

      {records.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/[0.08] p-10 text-center">
          <p className="text-sm text-slate-500">No DNS records yet</p>
        </div>
      ) : (
        <div className="rounded-xl border border-white/[0.06] overflow-hidden">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/[0.06] text-left text-xs text-slate-500">
                <th className="px-4 py-3 font-medium w-20">Type</th>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Value</th>
                <th className="px-4 py-3 font-medium text-right hidden sm:table-cell w-20">TTL</th>
                <th className="px-4 py-3 w-16"></th>
              </tr>
            </thead>
            <tbody>
              {records.map((r) => (
                <tr key={r.id} className="border-b border-white/[0.04] hover:bg-white/[0.02] transition">
                  <td className="px-4 py-2.5">
                    <span className={`inline-flex items-center rounded px-2 py-0.5 text-[11px] font-bold ${typeColors[r.record_type] || 'text-slate-400 bg-slate-500/10'}`}>
                      {r.record_type}
                    </span>
                  </td>
                  <td className="px-4 py-2.5 text-white font-mono text-xs">{r.name}</td>
                  <td className="px-4 py-2.5 text-slate-400 text-xs truncate max-w-[250px]">
                    {r.priority ? `${r.priority} ` : ''}{r.value}
                  </td>
                  <td className="px-4 py-2.5 text-right text-slate-500 text-xs hidden sm:table-cell">{r.ttl}</td>
                  <td className="px-4 py-2.5">
                    {!r.is_system && (
                      <div className="flex items-center justify-end gap-1">
                        <button onClick={() => openEdit(r)} className="p-1 rounded text-slate-400 hover:text-white transition"><Edit className="h-3.5 w-3.5" /></button>
                        <button onClick={() => remove(r.id)} className="p-1 rounded text-slate-400 hover:text-red-400 transition"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                    {r.is_system && <span className="text-[10px] text-slate-600">system</span>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-white">{modal === 'create' ? 'Add DNS Record' : 'Edit DNS Record'}</h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Type</label>
                  <select value={form.record_type} onChange={(e) => setForm({ ...form, record_type: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none">
                    {['A', 'AAAA', 'CNAME', 'MX', 'TXT', 'NS', 'SRV', 'CAA'].map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="@ or subdomain"
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white font-mono outline-none focus:border-blue-500/40" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Value</label>
                <input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })}
                  placeholder={form.record_type === 'A' ? '192.168.1.1' : form.record_type === 'CNAME' ? 'target.example.com' : 'value'}
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white font-mono outline-none focus:border-blue-500/40" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">TTL</label>
                  <select value={form.ttl} onChange={(e) => setForm({ ...form, ttl: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none">
                    <option value="300">5 min</option>
                    <option value="900">15 min</option>
                    <option value="3600">1 hour</option>
                    <option value="14400">4 hours</option>
                    <option value="86400">1 day</option>
                  </select>
                </div>
                {['MX', 'SRV'].includes(form.record_type) && (
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Priority</label>
                    <input type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}
                      placeholder="10"
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40" />
                  </div>
                )}
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setModal(null)} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-400 hover:text-white transition">Cancel</button>
              <button onClick={save} disabled={saving || !form.value}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 transition">
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {modal === 'create' ? 'Create' : 'Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


// ── Settings Tab ──

function SettingsTab({ domain, token, onUpdate }) {
  const [nsInput, setNsInput] = useState((domain.nameservers || []).join('\n'))
  const [saving, setSaving] = useState(false)

  async function saveNameservers() {
    setSaving(true)
    try {
      const ns = nsInput.split('\n').map((s) => s.trim()).filter(Boolean)
      await api(`/domains/nameservers/${domain.id}`, { method: 'PUT', token, body: { nameservers: ns } })
      onUpdate()
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  const ns = Array.isArray(domain.nameservers)
    ? domain.nameservers
    : (typeof domain.nameservers === 'string' ? JSON.parse(domain.nameservers) : [])

  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h4 className="text-sm font-semibold text-white mb-3">Nameservers</h4>
        <textarea
          value={nsInput}
          onChange={(e) => setNsInput(e.target.value)}
          rows={4}
          placeholder="ns1.webcrft.com&#10;ns2.webcrft.com"
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white font-mono resize-none outline-none focus:border-blue-500/40"
        />
        <button onClick={saveNameservers} disabled={saving}
          className="mt-2 flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 transition">
          {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save Nameservers
        </button>
      </div>

      <div className="border-t border-white/[0.06] pt-5">
        <h4 className="text-sm font-semibold text-white mb-3">Domain Info</h4>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between py-1.5 border-b border-white/[0.04]"><span className="text-slate-500">Registered</span><span className="text-white">{domain.registered_at ? new Date(domain.registered_at).toLocaleDateString('en-ZA') : '—'}</span></div>
          <div className="flex justify-between py-1.5 border-b border-white/[0.04]"><span className="text-slate-500">Expires</span><span className="text-white">{domain.expires_at ? new Date(domain.expires_at).toLocaleDateString('en-ZA') : '—'}</span></div>
          <div className="flex justify-between py-1.5 border-b border-white/[0.04]"><span className="text-slate-500">Registry</span><span className="text-white">{domain.registry_name || '—'}</span></div>
          <div className="flex justify-between py-1.5 border-b border-white/[0.04]"><span className="text-slate-500">Protocol</span><span className="text-white font-mono">{domain.protocol || '—'}</span></div>
          <div className="flex justify-between py-1.5 border-b border-white/[0.04]"><span className="text-slate-500">Last Synced</span><span className="text-white">{domain.last_provider_sync ? new Date(domain.last_provider_sync).toLocaleString('en-ZA') : 'Never'}</span></div>
          {domain.provider_statuses && JSON.parse(domain.provider_statuses || '[]').length > 0 && (
            <div className="py-1.5">
              <p className="text-slate-500 mb-1">Provider Statuses</p>
              <div className="flex flex-wrap gap-1">
                {JSON.parse(domain.provider_statuses || '[]').map((s) => (
                  <span key={s} className="rounded bg-slate-800 px-2 py-0.5 text-[10px] text-slate-400 font-mono">{s}</span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}


// ── Events / Activity Tab ──

function EventsTab({ events }) {
  if (!events || events.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/[0.08] p-10 text-center">
        <p className="text-sm text-slate-500">No activity yet</p>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {events.map((e) => (
        <div key={e.id} className="flex items-start gap-3 rounded-lg border border-white/[0.04] bg-white/[0.01] p-3">
          <div className="h-7 w-7 rounded-full bg-blue-600/15 flex items-center justify-center shrink-0 mt-0.5">
            <Globe className="h-3.5 w-3.5 text-blue-400" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs text-white font-medium">{(e.event_type || '').replace(/_/g, ' ')}</p>
            {e.description && <p className="text-[11px] text-slate-500 mt-0.5">{e.description}</p>}
            <p className="text-[10px] text-slate-600 mt-1">{new Date(e.created_at).toLocaleString('en-ZA')}</p>
          </div>
        </div>
      ))}
    </div>
  )
}


// ── Transfer Tab ──

function TransferTab({ domain, token, cur, onUpdate }) {
  const [authCode, setAuthCode] = useState(null)
  const [loadingAuth, setLoadingAuth] = useState(false)
  const [transferForm, setTransferForm] = useState({ domain_name: '', auth_code: '' })
  const [transferring, setTransferring] = useState(false)

  async function getAuthCode() {
    setLoadingAuth(true)
    try {
      const data = await api(`/domains/transfer-out/auth-code/${domain.id}`, { token })
      setAuthCode(data.auth_code)
    } catch (e) {
      alert(e.message || 'Failed to get auth code')
    }
    setLoadingAuth(false)
  }

  async function initiateTransferIn() {
    if (!transferForm.domain_name || !transferForm.auth_code) return
    setTransferring(true)
    try {
      await api(`/domains/transfer/${domain.id}`, {
        method: 'POST', token,
        body: { domain_name: transferForm.domain_name, auth_code: transferForm.auth_code },
      })
      alert('Transfer initiated')
      onUpdate()
    } catch (e) {
      alert(e.message || 'Transfer failed')
    }
    setTransferring(false)
  }

  return (
    <div className="space-y-6 max-w-lg">
      {/* Transfer Out */}
      <div>
        <h4 className="text-sm font-semibold text-white mb-2">Transfer Out</h4>
        <p className="text-xs text-slate-500 mb-3">
          Get your auth code to transfer this domain to another registrar.
          Domain must be unlocked first.
        </p>
        {domain.locked ? (
          <div className="flex items-center gap-2 rounded-lg border border-amber-500/20 bg-amber-500/[0.05] p-3">
            <Lock className="h-4 w-4 text-amber-400 shrink-0" />
            <p className="text-xs text-amber-400">Domain is locked. Unlock it in the settings above to enable transfer.</p>
          </div>
        ) : authCode ? (
          <div className="rounded-lg border border-white/[0.06] bg-white/[0.02] p-4">
            <p className="text-[11px] text-slate-500 mb-1">Auth / EPP Code</p>
            <div className="flex items-center gap-2">
              <code className="flex-1 rounded bg-slate-800 px-3 py-2 text-sm text-emerald-400 font-mono">{authCode}</code>
              <button onClick={() => navigator.clipboard.writeText(authCode)}
                className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition" title="Copy">
                <Copy className="h-4 w-4" />
              </button>
            </div>
          </div>
        ) : (
          <button onClick={getAuthCode} disabled={loadingAuth}
            className="flex items-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-400 hover:text-white transition disabled:opacity-40">
            {loadingAuth ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Shield className="h-3.5 w-3.5" />}
            Get Auth Code
          </button>
        )}
      </div>

      {/* Renew */}
      <div className="border-t border-white/[0.06] pt-5">
        <h4 className="text-sm font-semibold text-white mb-2">Renew Domain</h4>
        <p className="text-xs text-slate-500 mb-3">
          Manually renew this domain for another year.
          {domain.renewal_price ? ` Cost: ${cur.format(domain.renewal_price)}/yr` : ''}
        </p>
        <button
          onClick={async () => {
            if (!confirm('Renew this domain for 1 year?')) return
            try {
              await api(`/domains/renew/${domain.id}`, { method: 'POST', token, body: { years: 1 } })
              onUpdate()
            } catch (e) { alert(e.message) }
          }}
          className="flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-700 transition"
        >
          <RefreshCw className="h-3.5 w-3.5" /> Renew for 1 Year
        </button>
      </div>
    </div>
  )
}


// ═══════════════════════════════════════════════════════════════════════
// CONTACTS
// ═══════════════════════════════════════════════════════════════════════

function ContactsView({ token }) {
  const [contacts, setContacts] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null)
  const [saving, setSaving] = useState(false)
  const [form, setForm] = useState({
    contact_type: 'registrant', name: '', organization: '', street: '', city: '',
    province: '', postal_code: '', country_code: 'ZA', phone: '', email: '', registry_id: '',
  })
  const [registries, setRegistries] = useState([])

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const [c, r] = await Promise.all([
        api('/domains/contacts', { token }),
        api('/domains/platform/registries', { token }).catch(() => []),
      ])
      setContacts(c)
      setRegistries(r)
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  async function save() {
    setSaving(true)
    try {
      if (modal === 'create') {
        await api('/domains/contacts', { method: 'POST', body: form, token })
      } else {
        await api(`/domains/contacts/${modal}`, { method: 'PUT', body: form, token })
      }
      setModal(null)
      load()
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  async function remove(id) {
    if (!confirm('Delete this contact?')) return
    try {
      await api(`/domains/contacts/${id}`, { method: 'DELETE', token })
      load()
    } catch (e) { console.error(e) }
  }

  function openCreate() {
    setForm({
      contact_type: 'registrant', name: '', organization: '', street: '', city: '',
      province: '', postal_code: '', country_code: 'ZA', phone: '', email: '',
      registry_id: registries[0]?.id || '',
    })
    setModal('create')
  }

  function openEdit(c) {
    setForm({
      contact_type: c.contact_type, name: c.name, organization: c.organization || '',
      street: c.street, city: c.city, province: c.province || '',
      postal_code: c.postal_code, country_code: c.country_code,
      phone: c.phone, email: c.email, registry_id: c.registry_id,
    })
    setModal(c.id)
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <p className="text-xs text-slate-500">{contacts.length} contact{contacts.length !== 1 ? 's' : ''}</p>
        <button onClick={openCreate} className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition">
          <Plus className="h-4 w-4" /> Add Contact
        </button>
      </div>

      {loading ? (
        <div className="flex justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-slate-600" /></div>
      ) : contacts.length === 0 ? (
        <div className="rounded-xl border border-dashed border-white/[0.08] p-10 text-center">
          <Users className="mx-auto h-8 w-8 text-slate-600 mb-3" />
          <p className="text-sm text-slate-500">No contacts yet</p>
          <p className="text-xs text-slate-600 mt-1">Contacts are used for domain registration</p>
        </div>
      ) : (
        <div className="space-y-2">
          {contacts.map((c) => (
            <div key={c.id} className="flex items-center justify-between rounded-xl border border-white/[0.06] bg-white/[0.02] p-4">
              <div className="flex items-center gap-4 min-w-0">
                <div className="h-9 w-9 rounded-lg bg-violet-600/15 flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4 text-violet-400" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-white truncate">{c.name}</p>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500 mt-0.5">
                    <StatusBadge status={c.contact_type} />
                    <span>{c.email}</span>
                    {c.provider_handle && <span className="font-mono text-slate-600">#{c.provider_handle}</span>}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-1 shrink-0">
                <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 transition"><Edit className="h-3.5 w-3.5" /></button>
                <button onClick={() => remove(c.id)} className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 transition"><Trash2 className="h-3.5 w-3.5" /></button>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="w-full max-w-lg max-h-[85vh] overflow-y-auto rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
            <div className="flex items-center justify-between mb-5">
              <h3 className="text-base font-semibold text-white">{modal === 'create' ? 'Add Contact' : 'Edit Contact'}</h3>
              <button onClick={() => setModal(null)} className="text-slate-400 hover:text-white"><X className="h-5 w-5" /></button>
            </div>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Type</label>
                  <select value={form.contact_type} onChange={(e) => setForm({ ...form, contact_type: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none">
                    {['registrant', 'admin', 'tech', 'billing'].map((t) => <option key={t} value={t}>{t}</option>)}
                  </select>
                </div>
                {registries.length > 0 && modal === 'create' && (
                  <div>
                    <label className="block text-xs text-slate-400 mb-1.5">Registry</label>
                    <select value={form.registry_id} onChange={(e) => setForm({ ...form, registry_id: e.target.value })}
                      className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none">
                      {registries.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                    </select>
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Full Name</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Organization</label>
                  <input value={form.organization} onChange={(e) => setForm({ ...form, organization: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Street Address</label>
                <input value={form.street} onChange={(e) => setForm({ ...form, street: e.target.value })}
                  className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40" />
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">City</label>
                  <input value={form.city} onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Province</label>
                  <input value={form.province} onChange={(e) => setForm({ ...form, province: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Postal Code</label>
                  <input value={form.postal_code} onChange={(e) => setForm({ ...form, postal_code: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Phone</label>
                  <input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    placeholder="+27.123456789"
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white placeholder-slate-600 outline-none focus:border-blue-500/40" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Email</label>
                  <input value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                    className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40" />
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-6">
              <button onClick={() => setModal(null)} className="rounded-lg border border-white/10 px-4 py-2 text-sm text-slate-400 hover:text-white transition">Cancel</button>
              <button onClick={save} disabled={saving || !form.name || !form.email}
                className="flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 transition">
                {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                {modal === 'create' ? 'Create' : 'Update'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}


// ═══════════════════════════════════════════════════════════════════════
// ORG DOMAIN SETTINGS
// ═══════════════════════════════════════════════════════════════════════

function DomainSettings({ token }) {
  const [settings, setSettings] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => { load() }, [])

  async function load() {
    setLoading(true)
    try {
      const data = await api('/domains/settings', { token })
      setSettings(data || {
        default_nameservers: '["ns1.webcrft.com","ns2.webcrft.com"]',
        default_auto_renew: true,
        default_whois_privacy: false,
        renewal_reminder_days: 30,
      })
    } catch (e) { console.error(e) }
    setLoading(false)
  }

  async function save() {
    setSaving(true)
    try {
      const ns = typeof settings.default_nameservers === 'string'
        ? JSON.parse(settings.default_nameservers)
        : settings.default_nameservers
      await api('/domains/settings', {
        method: 'PUT', token,
        body: {
          default_nameservers: ns,
          default_auto_renew: settings.default_auto_renew,
          default_whois_privacy: settings.default_whois_privacy,
          renewal_reminder_days: settings.renewal_reminder_days,
        },
      })
    } catch (e) { console.error(e) }
    setSaving(false)
  }

  if (loading) return <div className="flex justify-center py-12"><Loader2 className="h-5 w-5 animate-spin text-slate-600" /></div>
  if (!settings) return null

  const ns = typeof settings.default_nameservers === 'string'
    ? JSON.parse(settings.default_nameservers || '[]')
    : (settings.default_nameservers || [])

  return (
    <div className="max-w-lg space-y-6">
      <div>
        <label className="block text-xs text-slate-400 mb-1.5">Default Nameservers</label>
        <textarea
          value={ns.join('\n')}
          onChange={(e) => setSettings({ ...settings, default_nameservers: JSON.stringify(e.target.value.split('\n').map((s) => s.trim()).filter(Boolean)) })}
          rows={3}
          className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white font-mono resize-none outline-none focus:border-blue-500/40"
        />
      </div>

      <div className="flex items-center gap-3">
        <label className="relative inline-flex cursor-pointer items-center">
          <input type="checkbox" checked={settings.default_auto_renew} onChange={(e) => setSettings({ ...settings, default_auto_renew: e.target.checked })} className="peer sr-only" />
          <div className="h-5 w-9 rounded-full bg-white/10 peer-checked:bg-blue-600 transition after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" />
        </label>
        <span className="text-sm text-white">Auto-renew new domains by default</span>
      </div>

      <div className="flex items-center gap-3">
        <label className="relative inline-flex cursor-pointer items-center">
          <input type="checkbox" checked={settings.default_whois_privacy} onChange={(e) => setSettings({ ...settings, default_whois_privacy: e.target.checked })} className="peer sr-only" />
          <div className="h-5 w-9 rounded-full bg-white/10 peer-checked:bg-blue-600 transition after:absolute after:left-0.5 after:top-0.5 after:h-4 after:w-4 after:rounded-full after:bg-white after:transition peer-checked:after:translate-x-4" />
        </label>
        <span className="text-sm text-white">WHOIS privacy by default</span>
      </div>

      <div>
        <label className="block text-xs text-slate-400 mb-1.5">Renewal Reminder (days before expiry)</label>
        <input type="number" value={settings.renewal_reminder_days || 30}
          onChange={(e) => setSettings({ ...settings, renewal_reminder_days: parseInt(e.target.value) || 30 })}
          className="w-full max-w-[120px] rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white outline-none focus:border-blue-500/40" />
      </div>

      <button onClick={save} disabled={saving}
        className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white hover:bg-blue-700 disabled:opacity-40 transition">
        {saving && <Loader2 className="h-3.5 w-3.5 animate-spin" />} Save Settings
      </button>
    </div>
  )
}


// ═══════════════════════════════════════════════════════════════════════
// MAIN PAGE (route-aware)
// ═══════════════════════════════════════════════════════════════════════

const PAGE_TITLES = {
  search: null,
  list: { title: 'My Domains', desc: 'Manage your registered domains' },
  contacts: { title: 'Contacts', desc: 'Manage contacts for domain registration' },
  settings: { title: 'Domain Settings', desc: 'Configure default domain preferences' },
}

export default function Domains() {
  const { session } = useAuth()
  const location = useLocation()
  const token = session?.access_token
  const cur = useCurrency()

  const segments = location.pathname.split('/')
  const subPage = segments[3] || ''

  if (!subPage) return <Navigate to="/admin/domains/search" replace />

  const pageInfo = PAGE_TITLES[subPage]

  return (
    <div className="max-w-5xl mx-auto pb-12 space-y-6">
      {pageInfo && (
        <div>
          <h1 className="text-2xl font-bold text-white">{pageInfo.title}</h1>
          <p className="text-sm text-slate-500 mt-1">{pageInfo.desc}</p>
        </div>
      )}

      {subPage === 'search' && <DomainSearch token={token} cur={cur} />}
      {subPage === 'list' && <DomainList token={token} cur={cur} />}
      {subPage === 'contacts' && <ContactsView token={token} />}
      {subPage === 'settings' && <DomainSettings token={token} />}
    </div>
  )
}
