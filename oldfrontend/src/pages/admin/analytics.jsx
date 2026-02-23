import { useState, useEffect } from 'react'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import SitePicker from '../../components/admin/site-picker'
import {
  Eye, Users, Clock, MousePointerClick,
  Monitor, Smartphone, Tablet, Loader2,
  BarChart3,
} from 'lucide-react'
function pct(n, d) { return d > 0 ? `${Math.round((n / d) * 100)}%` : '0%' }

function StatCard({ icon: Icon, label, value, sub, color }) {
  const colors = {
    blue: 'bg-blue-500/10 text-blue-400',
    emerald: 'bg-emerald-500/10 text-emerald-400',
    violet: 'bg-violet-500/10 text-violet-400',
    amber: 'bg-amber-500/10 text-amber-400',
    cyan: 'bg-cyan-500/10 text-cyan-400',
    red: 'bg-red-500/10 text-red-400',
  }
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-5">
      <div className="flex items-center justify-between">
        <div className={`rounded-xl p-2.5 ${colors[color] || colors.blue}`}>
          <Icon className="h-5 w-5" />
        </div>
        {sub && <span className="text-[11px] text-slate-500">{sub}</span>}
      </div>
      <p className="mt-4 text-2xl font-bold text-white">{value}</p>
      <p className="mt-1 text-sm text-slate-400">{label}</p>
    </div>
  )
}

function SimpleBarChart({ data, color = 'blue' }) {
  if (!data || data.length === 0) return null
  const max = Math.max(...data.map((d) => d.value), 1)
  const gradients = {
    blue: 'from-blue-600 to-blue-400',
    emerald: 'from-emerald-600 to-emerald-400',
    violet: 'from-violet-600 to-violet-400',
  }
  return (
    <div className="flex items-end gap-1 h-32">
      {data.map((d, i) => (
        <div key={i} className="flex flex-1 flex-col items-center gap-1.5">
          <div className="w-full flex justify-center" style={{ height: '100px' }}>
            <div
              className={`w-full max-w-6 rounded-t bg-gradient-to-t ${gradients[color] || gradients.blue} transition-all duration-500`}
              style={{ height: `${Math.max((d.value / max) * 100, 2)}%` }}
              title={`${d.label}: ${d.value}`}
            />
          </div>
          <span className="text-[9px] text-slate-600 truncate w-full text-center">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

function SectionTitle({ icon: Icon, title, subtitle }) {
  return (
    <div className="flex items-center gap-3 mb-4">
      <div className="rounded-lg bg-white/5 p-2"><Icon className="h-5 w-5 text-slate-400" /></div>
      <div>
        <h3 className="text-base font-semibold text-white">{title}</h3>
        {subtitle && <p className="text-sm text-slate-400 mt-0.5">{subtitle}</p>}
      </div>
    </div>
  )
}

function TableCard({ title, columns, rows }) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
      <h3 className="text-base font-semibold text-white mb-4">{title}</h3>
      {rows.length === 0 ? (
        <p className="text-sm text-slate-500 text-center py-4">No data yet</p>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/5 text-left text-xs text-slate-500">
                {columns.map((c) => (
                  <th key={c.key} className={`pb-3 font-medium ${c.align === 'right' ? 'text-right' : ''}`}>{c.label}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row, i) => (
                <tr key={i} className="border-b border-white/5 last:border-0 hover:bg-white/[0.02] transition">
                  {columns.map((c) => (
                    <td key={c.key} className={`py-3 ${c.align === 'right' ? 'text-right' : ''} ${c.style || 'text-slate-300'}`}>
                      {c.render ? c.render(row) : row[c.key]}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}


export default function Analytics() {
  const { user, session } = useAuth()
  const [siteId, setSiteId] = useState(null)
  const [loading, setLoading] = useState(false)

  const [traffic, setTraffic] = useState({ views: 0, visitors: 0, sessions: 0, bounceRate: 0, avgDuration: 0 })
  const [dailyViews, setDailyViews] = useState([])
  const [topPages, setTopPages] = useState([])
  const [devices, setDevices] = useState([])
  const [referrers, setReferrers] = useState([])

  useEffect(() => { if (siteId) loadAll() }, [siteId])

  async function loadAll() {
    setLoading(true)
    await loadTraffic()
    setLoading(false)
  }

  async function loadTraffic() {
    try {
      const data = await api('/analytics', {
        token: session?.access_token,
        params: siteId ? { site_id: siteId } : {},
      })

      setTraffic({
        views: data.traffic.views,
        visitors: data.traffic.visitors,
        sessions: data.traffic.sessions,
        bounceRate: data.traffic.bounce_rate,
        avgDuration: data.traffic.avg_duration,
      })

      setDailyViews(
        (data.daily_views || []).map((d) => ({
          label: new Date(d.date).toLocaleDateString('en-ZA', { weekday: 'short' }),
          value: d.value,
        }))
      )

      setTopPages(data.top_pages || [])

      const dc = data.devices || {}
      const total = Object.values(dc).reduce((a, b) => a + b, 0) || 1
      setDevices([
        { label: 'Desktop', count: dc.Desktop || 0, pct: Math.round(((dc.Desktop || 0) / total) * 100), icon: Monitor, color: 'blue' },
        { label: 'Mobile', count: dc.Mobile || 0, pct: Math.round(((dc.Mobile || 0) / total) * 100), icon: Smartphone, color: 'violet' },
        { label: 'Tablet', count: dc.Tablet || 0, pct: Math.round(((dc.Tablet || 0) / total) * 100), icon: Tablet, color: 'amber' },
      ])

      setReferrers(data.referrers || [])
    } catch (e) { console.error('traffic:', e) }
  }

  const formatDuration = (s) => {
    if (s < 60) return `${s}s`
    return `${Math.floor(s / 60)}m ${s % 60}s`
  }

  return (
    <div className="mx-auto max-w-6xl space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="mt-1 text-sm text-slate-400">Comprehensive performance insights</p>
        </div>
        <div className="flex items-center gap-3">
          <SitePicker value={siteId} onChange={setSiteId} />
        </div>
      </div>

      {!siteId ? (
        <div className="rounded-xl border border-dashed border-white/[0.08] p-10 text-center">
          <BarChart3 className="mx-auto h-8 w-8 text-slate-600 mb-3" />
          <p className="text-sm text-slate-500">Select a site to view analytics</p>
        </div>
      ) : loading ? (
        <div className="flex justify-center py-20"><Loader2 className="h-6 w-6 animate-spin text-slate-600" /></div>
      ) : (
        <>
          {/* ═══════════ TRAFFIC ═══════════ */}
          <div>
            <SectionTitle icon={Eye} title="Traffic" subtitle="Page views, visitors & sessions (30 days)" />
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 mb-6">
              <StatCard icon={Eye} label="Page Views" value={traffic.views.toLocaleString()} color="blue" />
              <StatCard icon={Users} label="Unique Visitors" value={traffic.visitors.toLocaleString()} color="violet" />
              <StatCard icon={Clock} label="Avg. Duration" value={formatDuration(traffic.avgDuration)} color="emerald" />
              <StatCard icon={MousePointerClick} label="Bounce Rate" value={`${traffic.bounceRate}%`} color="amber" />
            </div>

            <div className="grid gap-6 lg:grid-cols-3 mb-6">
              <div className="lg:col-span-2 rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <h4 className="text-sm font-semibold text-white mb-4">Daily Page Views (7 days)</h4>
                {dailyViews.length > 0 ? <SimpleBarChart data={dailyViews} color="blue" /> : <p className="text-sm text-slate-500 text-center py-6">No data yet</p>}
              </div>

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <h4 className="text-sm font-semibold text-white mb-4">Devices</h4>
                <div className="space-y-4">
                  {devices.map((d) => (
                    <div key={d.label}>
                      <div className="flex items-center justify-between mb-1.5">
                        <div className="flex items-center gap-2"><d.icon className="h-4 w-4 text-slate-400" /><span className="text-sm text-slate-300">{d.label}</span></div>
                        <span className="text-xs text-slate-500">{d.pct}% ({d.count})</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-white/5 overflow-hidden">
                        <div className={`h-full rounded-full transition-all duration-700 ${d.color === 'blue' ? 'bg-blue-500' : d.color === 'violet' ? 'bg-violet-500' : 'bg-amber-500'}`}
                          style={{ width: `${d.pct}%` }} />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-2">
              <TableCard title="Top Pages" rows={topPages}
                columns={[
                  { key: 'title', label: 'Page', render: (r) => <div><p className="font-medium text-white truncate">{r.title}</p><p className="text-xs text-slate-500">{r.path}</p></div> },
                  { key: 'views', label: 'Views', align: 'right', style: 'text-white font-medium', render: (r) => r.views.toLocaleString() },
                ]} />

              <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
                <h4 className="text-sm font-semibold text-white mb-4">Referrers</h4>
                {referrers.length === 0 ? (
                  <p className="text-sm text-slate-500 text-center py-4">No referrer data</p>
                ) : (
                  <div className="space-y-3">
                    {referrers.map((r) => (
                      <div key={r.source} className="flex items-center justify-between">
                        <div className="flex items-center gap-2 min-w-0 flex-1">
                          <div className="h-2 w-2 rounded-full bg-blue-400 shrink-0" />
                          <span className="text-sm text-slate-300 truncate">{r.source}</span>
                        </div>
                        <div className="flex items-center gap-3 ml-4">
                          <span className="text-sm font-medium text-white">{r.pct}%</span>
                          <span className="text-xs text-slate-500 w-10 text-right">{r.count}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Empty state if nothing */}
          {traffic.views === 0 && (
            <div className="rounded-2xl border border-dashed border-white/[0.08] p-10 text-center">
              <BarChart3 className="mx-auto h-10 w-10 text-slate-600 mb-3" />
              <h3 className="text-base font-semibold text-white mb-1.5">No analytics data yet</h3>
              <p className="text-sm text-slate-500 max-w-sm mx-auto">
                Data will appear here once your site receives traffic.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
