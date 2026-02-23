import { useState, useEffect } from 'react'
import { useParams, NavLink, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import {
  ArrowLeft,
  Globe,
  Loader2,
  Save,
  Check,
  Trash2,
} from 'lucide-react'

export default function SiteSettings() {
  const { siteId } = useParams()
  const navigate = useNavigate()
  const { user, session } = useAuth()

  const [site, setSite] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState('draft')

  const [showDelete, setShowDelete] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useEffect(() => {
    if (!siteId) return
    loadSite()
  }, [siteId])

  async function loadSite() {
    setLoading(true)
    try {
      const data = await api(`/sites/${siteId}`, { token: session.access_token })
      setSite(data)
      setName(data.name)
      setSlug(data.slug)
      setDescription(data.description || '')
      setStatus(data.status)
    } catch (err) {
      console.error('Load error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!name.trim() || !slug.trim()) return

    setSaving(true)
    setSaved(false)
    try {
      const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-')
      const updated = await api(`/sites/${siteId}`, {
        method: 'PUT',
        token: session.access_token,
        body: {
          name: name.trim(),
          slug: cleanSlug,
          description: description.trim() || null,
          status,
        },
      })
      setSite(updated)
      setSlug(updated.slug)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error('Save error:', err)
    } finally {
      setSaving(false)
    }
  }

  async function handleDelete() {
    setDeleting(true)
    try {
      await api(`/sites/${siteId}`, { method: 'DELETE', token: session.access_token })
      navigate('/admin/sites')
    } catch (err) {
      console.error('Delete error:', err)
      setDeleting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!site) {
    return (
      <div className="text-center py-20">
        <p className="text-slate-400 mb-4">Site not found</p>
        <NavLink to="/admin/sites" className="text-blue-400 hover:text-blue-300 text-sm">Back to Sites</NavLink>
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div className="flex items-center gap-3">
        <NavLink
          to={`/admin/sites/${siteId}`}
          className="rounded-lg p-1.5 text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <ArrowLeft className="h-5 w-5" />
        </NavLink>
        <div>
          <h1 className="text-xl font-bold text-white">Site Settings</h1>
          <p className="text-xs text-slate-500">{site.name}</p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-5">
          <h2 className="text-sm font-semibold text-white">General</h2>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Site Name</label>
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition" required />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Slug</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500 font-mono">/</span>
              <input value={slug} onChange={(e) => setSlug(e.target.value)} className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white font-mono placeholder-slate-500 outline-none focus:border-blue-500/50 transition" required />
            </div>
            <p className="mt-1 text-[11px] text-slate-600">URL-safe identifier. Lowercase letters, numbers, and hyphens only.</p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Description</label>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3} className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition resize-none" placeholder="Brief description of this site..." />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Status</label>
            <div className="flex gap-2">
              {['draft', 'published', 'archived'].map((s) => (
                <button key={s} type="button" onClick={() => setStatus(s)}
                  className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition ${
                    status === s
                      ? s === 'published' ? 'bg-emerald-600/20 text-emerald-400 border border-emerald-500/30'
                        : s === 'archived' ? 'bg-amber-600/20 text-amber-400 border border-amber-500/30'
                        : 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                      : 'bg-white/5 text-slate-400 border border-white/10 hover:border-white/20'
                  }`}>
                  <span className={`h-1.5 w-1.5 rounded-full ${s === 'published' ? 'bg-emerald-400' : s === 'archived' ? 'bg-amber-400' : 'bg-blue-400'}`} />
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50">
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : saved ? <Check className="h-4 w-4" /> : <Save className="h-4 w-4" />}
            {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
          </button>
        </div>
      </form>

      <div className="rounded-2xl border border-red-500/20 bg-red-500/[0.03] p-6">
        <h2 className="text-sm font-semibold text-red-400 mb-2">Danger Zone</h2>
        <p className="text-xs text-slate-400 mb-4">Permanently delete this site and all its code versions and data. This action cannot be undone.</p>
        <button onClick={() => setShowDelete(true)} className="inline-flex items-center gap-2 rounded-lg border border-red-500/30 px-4 py-2 text-sm font-medium text-red-400 transition hover:bg-red-600 hover:text-white hover:border-red-600">
          <Trash2 className="h-4 w-4" /> Delete Site
        </button>
      </div>

      {showDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm" onClick={() => !deleting && setShowDelete(false)}>
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-slate-900 p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center gap-3 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-red-500/10 text-red-400"><Trash2 className="h-5 w-5" /></div>
              <div>
                <h3 className="text-sm font-semibold text-white">Delete "{site.name}"?</h3>
                <p className="text-xs text-slate-400">This cannot be undone.</p>
              </div>
            </div>
            <div className="flex justify-end gap-2">
              <button onClick={() => setShowDelete(false)} disabled={deleting} className="rounded-lg px-4 py-2 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white disabled:opacity-50">Cancel</button>
              <button onClick={handleDelete} disabled={deleting} className="inline-flex items-center gap-2 rounded-lg bg-red-600 px-4 py-2 text-sm font-medium text-white transition hover:bg-red-700 disabled:opacity-50">
                {deleting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Trash2 className="h-4 w-4" />} Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
