import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { useLayout } from '../../context/layout-context'
import { api } from '../../lib/api'
import {
  Plus,
  Globe,
  Search,
  LayoutGrid,
  List,
  ExternalLink,
  MoreHorizontal,
  X,
  Loader2,
  Pencil,
  MessageSquare,
  Sparkles,
  ArrowRight,
  Palette,
  Zap,
  MousePointerClick,
} from 'lucide-react'

function slugify(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
}

function CreateSiteDialog({ open, onClose, onCreated }) {
  const { session } = useAuth()
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const slug = slugify(name || '')

  const handleCreate = async (e) => {
    e.preventDefault()
    if (!name.trim()) return

    setLoading(true)
    setError('')

    try {
      const site = await api('/sites', {
        method: 'POST',
        token: session.access_token,
        body: { name: name.trim(), slug },
      })
      if (site.error) throw new Error(site.error)
      onCreated(site)
    } catch (err) {
      setError(err.message || 'Failed to create site')
    } finally {
      setLoading(false)
    }
  }

  if (!open) return null

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="fixed inset-0 bg-black/60 backdrop-blur-sm" onClick={onClose} />
      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-white">Create New Site</h2>
          <button onClick={onClose} className="text-slate-400 hover:text-white transition">
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleCreate}>
          <div className="mb-2">
            <label className="block text-sm font-medium text-slate-300 mb-1.5">Site Name</label>
            <input
              autoFocus
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="My Awesome Site"
              className="w-full rounded-lg border border-white/10 bg-white/5 px-4 py-2.5 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>

          {slug && (
            <p className="text-xs text-slate-500 mb-4">
              Slug: <span className="text-slate-400 font-mono">{slug}</span>
            </p>
          )}

          {error && (
            <p className="text-sm text-red-400 mb-4">{error}</p>
          )}

          <div className="flex justify-end gap-3 mt-6">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !name.trim()}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading && <Loader2 className="h-4 w-4 animate-spin" />}
              Create Site
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Sites() {
  const { user, session } = useAuth()
  const { setChatOpen } = useLayout()
  const navigate = useNavigate()
  const [view, setView] = useState('grid')
  const [search, setSearch] = useState('')
  const [sites, setSites] = useState([])
  const [loading, setLoading] = useState(true)
  const [showCreate, setShowCreate] = useState(false)

  useEffect(() => {
    if (!user) return
    fetchSites()
  }, [user])

  async function fetchSites() {
    setLoading(true)
    try {
      const data = await api('/sites', { token: session.access_token })
      setSites(data || [])
    } catch (err) {
      console.error('Failed to fetch sites:', err)
    } finally {
      setLoading(false)
    }
  }

  const filtered = sites.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.slug.toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Sites</h1>
          <p className="mt-1 text-sm text-slate-400">Manage your websites</p>
        </div>
        <button
          onClick={() => setShowCreate(true)}
          className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
        >
          <Plus className="h-4 w-4" />
          New Site
        </button>
      </div>

      {sites.length > 0 && (
        <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="relative w-full sm:max-w-xs">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search sites..."
              className="w-full rounded-lg border border-white/10 bg-white/5 py-2.5 pl-10 pr-4 text-sm text-white placeholder-slate-500 outline-none transition focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
            />
          </div>
          <div className="flex items-center gap-1 rounded-lg border border-white/10 bg-white/5 p-1">
            <button
              onClick={() => setView('grid')}
              className={`rounded-md p-1.5 transition ${view === 'grid' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-white'}`}
            >
              <LayoutGrid className="h-4 w-4" />
            </button>
            <button
              onClick={() => setView('list')}
              className={`rounded-md p-1.5 transition ${view === 'list' ? 'bg-white/10 text-white' : 'text-slate-500 hover:text-white'}`}
            >
              <List className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}

      {loading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
        </div>
      )}

      {!loading && sites.length === 0 && (
        <div className="space-y-6">
          <div className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-gradient-to-br from-blue-600/[0.08] via-violet-600/[0.05] to-transparent p-8 sm:p-12">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(99,102,241,0.08),transparent_60%)]" />
            <div className="absolute top-6 right-6 opacity-[0.04]">
              <Globe className="h-56 w-56" strokeWidth={0.5} />
            </div>

            <div className="relative max-w-xl">
              <div className="inline-flex items-center gap-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 px-3 py-1 mb-5">
                <Sparkles className="h-3.5 w-3.5 text-blue-400" />
                <span className="text-[11px] font-medium text-blue-400">Get started in seconds</span>
              </div>

              <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
                Build your first website
              </h2>
              <p className="text-sm sm:text-base text-slate-400 leading-relaxed mb-8">
                Create a beautiful, responsive website in minutes. Use our visual editor to drag and drop, or just tell our AI what you want in plain English.
              </p>

              <div className="flex flex-col sm:flex-row gap-3">
                <button
                  onClick={() => setShowCreate(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500 shadow-lg shadow-blue-600/20 hover:shadow-blue-500/30"
                >
                  <Plus className="h-4 w-4" />
                  Create a Site
                </button>
                <button
                  onClick={() => setChatOpen(true)}
                  className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/[0.08] bg-white/[0.03] px-6 py-3.5 text-sm font-medium text-slate-300 transition hover:bg-white/[0.06] hover:text-white hover:border-white/[0.12]"
                >
                  <MessageSquare className="h-4 w-4" />
                  Build with AI Chat
                  <ArrowRight className="h-3.5 w-3.5 text-slate-500" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { icon: MessageSquare, title: 'AI Chat Builder', desc: 'Describe what you want and our AI builds it for you, instantly.', color: 'violet' },
              { icon: Zap, title: 'Instant Publish', desc: 'Go live with one click. Your site gets a fast, secure URL immediately.', color: 'emerald' },
            ].map((f) => (
              <div key={f.title} className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 hover:border-white/[0.1] transition">
                <div className={`h-9 w-9 rounded-lg flex items-center justify-center mb-3 ${
                  f.color === 'blue' ? 'bg-blue-600/10' : f.color === 'violet' ? 'bg-violet-600/10' : 'bg-emerald-600/10'
                }`}>
                  <f.icon className={`h-[18px] w-[18px] ${
                    f.color === 'blue' ? 'text-blue-400' : f.color === 'violet' ? 'text-violet-400' : 'text-emerald-400'
                  }`} />
                </div>
                <h4 className="text-sm font-semibold text-white mb-1">{f.title}</h4>
                <p className="text-xs text-slate-500 leading-relaxed">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {!loading && filtered.length > 0 && view === 'grid' && (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((site) => (
            <div
              key={site.id}
              onClick={() => navigate(`/admin/sites/${site.id}`)}
              className="group cursor-pointer rounded-xl border border-white/10 bg-white/5 p-5 transition hover:border-white/20 hover:bg-white/[0.07]"
            >
              <div className="mb-4 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-600/10 text-blue-400">
                  <Globe className="h-5 w-5" />
                </div>
                <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition">
                  <button
                    onClick={(e) => { e.stopPropagation(); navigate(`/admin/sites/${site.id}`) }}
                    className="rounded-lg p-1.5 text-slate-500 transition hover:bg-white/10 hover:text-white"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                </div>
              </div>
              <h3 className="font-semibold text-white truncate">{site.name}</h3>
              <p className="mt-1 text-sm text-slate-500 truncate font-mono">{site.slug}</p>
              <div className="mt-4 flex items-center gap-2">
                <span
                  className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                    site.status === 'published'
                      ? 'bg-green-500/10 text-green-400'
                      : site.status === 'archived'
                      ? 'bg-slate-500/10 text-slate-400'
                      : 'bg-amber-500/10 text-amber-400'
                  }`}
                >
                  <span
                    className={`h-1.5 w-1.5 rounded-full ${
                      site.status === 'published'
                        ? 'bg-green-400'
                        : site.status === 'archived'
                        ? 'bg-slate-400'
                        : 'bg-amber-400'
                    }`}
                  />
                  {site.status === 'published' ? 'Live' : site.status === 'archived' ? 'Archived' : 'Draft'}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {!loading && filtered.length > 0 && view === 'list' && (
        <div className="rounded-xl border border-white/10 overflow-hidden">
          {filtered.map((site, i) => (
            <div
              key={site.id}
              onClick={() => navigate(`/admin/sites/${site.id}`)}
              className={`flex cursor-pointer items-center gap-4 px-5 py-4 transition hover:bg-white/5 ${
                i > 0 ? 'border-t border-white/5' : ''
              }`}
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-400">
                <Globe className="h-5 w-5" />
              </div>
              <div className="flex-1 min-w-0">
                <h3 className="font-semibold text-white truncate">{site.name}</h3>
                <p className="text-sm text-slate-500 font-mono truncate">{site.slug}</p>
              </div>
              <span
                className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium ${
                  site.status === 'published'
                    ? 'bg-green-500/10 text-green-400'
                    : 'bg-amber-500/10 text-amber-400'
                }`}
              >
                {site.status === 'published' ? 'Live' : 'Draft'}
              </span>
              <Pencil className="h-4 w-4 text-slate-500 shrink-0" />
            </div>
          ))}
        </div>
      )}

      <CreateSiteDialog
        open={showCreate}
        onClose={() => setShowCreate(false)}
        onCreated={(site) => {
          setShowCreate(false)
          navigate(`/admin/sites/${site.id}`)
        }}
      />
    </div>
  )
}
