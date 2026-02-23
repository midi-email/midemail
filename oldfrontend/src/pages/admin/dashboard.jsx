import { useState, useEffect } from 'react'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import { NavLink } from 'react-router-dom'
import {
  Globe,
  Eye,
  Users,
  ArrowUpRight,
  BarChart3,
  Sparkles,
  Plus,
  Pencil,
} from 'lucide-react'
import ChatDrawer from '../../components/editor/chat-drawer'

function getDisplayName(user) {
  if (user?.user_metadata?.full_name) return user.user_metadata.full_name
  if (user?.email) return user.email.split('@')[0]
  return 'there'
}

function getGreeting() {
  const hour = new Date().getHours()
  if (hour < 12) return 'Good morning'
  if (hour < 18) return 'Good afternoon'
  return 'Good evening'
}

function MiniStatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3">
      <div className={`rounded-lg p-2 ${color}`}>
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <p className="text-lg font-bold text-white leading-tight">{value}</p>
        <p className="text-[11px] text-slate-500">{label}</p>
      </div>
    </div>
  )
}

function RecentSites({ sites }) {
  if (sites.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-white/10 bg-white/[0.02] p-5 text-center">
        <Globe className="mx-auto h-6 w-6 text-slate-600 mb-2" />
        <p className="text-sm text-slate-500">No sites yet</p>
        <NavLink
          to="/admin/sites"
          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-blue-400 hover:text-blue-300"
        >
          <Plus className="h-3 w-3" />
          Create one
        </NavLink>
      </div>
    )
  }

  return (
    <div className="space-y-2">
      {sites.slice(0, 4).map((site) => (
        <NavLink
          key={site.id}
          to={`/admin/sites/${site.id}`}
          className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3 transition hover:border-white/20 hover:bg-white/[0.06]"
        >
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-blue-600/10 text-blue-400">
            <Globe className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-medium text-white truncate">{site.name}</p>
            <p className="text-[11px] text-slate-500 font-mono truncate">{site.slug}</p>
          </div>
          <span className={`shrink-0 h-2 w-2 rounded-full ${
            site.status === 'published' ? 'bg-emerald-400' : 'bg-amber-400'
          }`} />
        </NavLink>
      ))}
      {sites.length > 4 && (
        <NavLink
          to="/admin/sites"
          className="block text-center text-xs font-medium text-blue-400 hover:text-blue-300 py-1"
        >
          View all {sites.length} sites
        </NavLink>
      )}
    </div>
  )
}

export default function Home() {
  const { user, session } = useAuth()
  const name = getDisplayName(user)
  const greeting = getGreeting()

  const [sites, setSites] = useState([])
  const [siteCount, setSiteCount] = useState(0)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    if (!user || !session?.access_token) return
    fetchSites()
  }, [user, session?.access_token])

  async function fetchSites() {
    try {
      const data = await api('/dashboard', { token: session.access_token })
      setSites(data.sites || [])
      setSiteCount(data.stats?.sites ?? 0)
    } catch (err) {
      console.error('Failed to fetch sites:', err)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex flex-col lg:flex-row gap-6 max-w-[1400px] mx-auto h-[calc(100vh-8rem)]">
      {/* ─── Left: Insights ─── */}
      <div className="w-72 shrink-0 space-y-6 hidden lg:block">
        <div>
          <h1 className="text-xl font-bold text-white">
            {greeting},{' '}
            <span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
              {name}
            </span>
          </h1>
          <p className="mt-1 text-xs text-slate-500">Here's your overview</p>
        </div>

        <div className="grid grid-cols-1 gap-2">
          <MiniStatCard icon={Globe} label="Total Sites" value={loading ? '...' : siteCount} color="bg-blue-500/10 text-blue-400" />
          <MiniStatCard icon={Eye} label="Page Views" value="—" color="bg-emerald-500/10 text-emerald-400" />
          <MiniStatCard icon={Users} label="Visitors" value="—" color="bg-violet-500/10 text-violet-400" />
        </div>

        <div>
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-white">Recent Sites</h2>
            <NavLink
              to="/admin/sites"
              className="text-[11px] font-medium text-blue-400 hover:text-blue-300"
            >
              See all
            </NavLink>
          </div>
          {!loading && <RecentSites sites={sites} />}
        </div>

        <div className="space-y-1">
          <NavLink
            to="/admin/analytics"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <BarChart3 className="h-4 w-4" />
            Analytics
            <ArrowUpRight className="ml-auto h-3.5 w-3.5" />
          </NavLink>
          <NavLink
            to="/admin/sites"
            className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <Plus className="h-4 w-4" />
            New Site
            <ArrowUpRight className="ml-auto h-3.5 w-3.5" />
          </NavLink>
        </div>
      </div>

      {/* ─── Mobile greeting ─── */}
      <div className="shrink-0 lg:hidden">
        <h1 className="text-xl font-bold text-white">
          {greeting},{' '}
          <span className="bg-gradient-to-r from-blue-400 to-violet-400 bg-clip-text text-transparent">
            {name}
          </span>
        </h1>
      </div>

      {/* ─── Right: Chat (main focus) ─── */}
      <div className="flex-1 flex flex-col min-h-0 rounded-2xl border border-white/10 bg-white/[0.02] overflow-hidden">
        <ChatDrawer onCodeUpdate={null} />
      </div>
    </div>
  )
}
