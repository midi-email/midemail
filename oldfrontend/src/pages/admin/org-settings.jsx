import { useState, useEffect } from 'react'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import {
  Building2,
  Loader2,
  Save,
  Check,
  Trash2,
  Upload,
} from 'lucide-react'

export default function OrgSettings() {
  const { user, session } = useAuth()

  const [org, setOrg] = useState(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  const [name, setName] = useState('')
  const [slug, setSlug] = useState('')
  const [logoUrl, setLogoUrl] = useState('')

  useEffect(() => {
    if (!user) return
    loadOrg()
  }, [user])

  async function loadOrg() {
    setLoading(true)
    try {
      const data = await api('/org', { token: session.access_token })
      if (data) {
        setOrg(data)
        setName(data.name)
        setSlug(data.slug)
        setLogoUrl(data.logo_url || '')
      }
    } catch (err) {
      console.error('Load error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handleSave(e) {
    e.preventDefault()
    if (!name.trim() || !slug.trim() || !org) return

    setSaving(true)
    setSaved(false)
    try {
      await api('/org', {
        method: 'PUT',
        token: session.access_token,
        body: {
          name: name.trim(),
          slug: slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-'),
          logo_url: logoUrl.trim() || null,
        },
      })
      const cleanSlug = slug.trim().toLowerCase().replace(/[^a-z0-9-]/g, '-').replace(/-+/g, '-')
      setOrg((o) => ({ ...o, name: name.trim(), slug: cleanSlug, logo_url: logoUrl.trim() || null }))
      setSlug(cleanSlug)
      setSaved(true)
      setTimeout(() => setSaved(false), 2000)
    } catch (err) {
      console.error('Save error:', err)
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  if (!org) {
    return (
      <div className="text-center py-20">
        <Building2 className="mx-auto h-10 w-10 text-slate-600 mb-3" />
        <p className="text-sm text-slate-400">No organization found</p>
        <p className="text-xs text-slate-600 mt-1">Create a site first to set up your organization</p>
      </div>
    )
  }

  const isAdmin = ['owner', 'admin'].includes(org.user_role)

  return (
    <div className="mx-auto max-w-2xl space-y-8">
      <div>
        <h1 className="text-xl font-bold text-white">Organization Settings</h1>
        <p className="text-xs text-slate-500 mt-1">Manage your organization details</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-5">
          <h2 className="text-sm font-semibold text-white">General</h2>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Organization Name</label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={!isAdmin}
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition disabled:opacity-50 disabled:cursor-not-allowed"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Slug</label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-slate-500 font-mono">/org/</span>
              <input
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                disabled={!isAdmin}
                className="flex-1 rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white font-mono placeholder-slate-500 outline-none focus:border-blue-500/50 transition disabled:opacity-50 disabled:cursor-not-allowed"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-400 mb-1.5">Logo URL</label>
            <input
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              disabled={!isAdmin}
              placeholder="https://..."
              className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition disabled:opacity-50 disabled:cursor-not-allowed"
            />
            {logoUrl && (
              <div className="mt-2">
                <img src={logoUrl} alt="Logo preview" className="h-12 w-12 rounded-lg object-cover border border-white/10" />
              </div>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <h2 className="text-sm font-semibold text-white mb-3">Info</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
            <div>
              <p className="text-xs text-slate-500">Your Role</p>
              <p className="text-white font-medium capitalize">{org.user_role}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Created</p>
              <p className="text-white font-medium">{new Date(org.created_at).toLocaleDateString()}</p>
            </div>
            <div>
              <p className="text-xs text-slate-500">Org ID</p>
              <p className="text-slate-400 font-mono text-xs truncate">{org.id}</p>
            </div>
          </div>
        </div>

        {isAdmin && (
          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2 text-sm font-medium text-white transition hover:bg-blue-700 disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : saved ? (
                <Check className="h-4 w-4" />
              ) : (
                <Save className="h-4 w-4" />
              )}
              {saving ? 'Saving...' : saved ? 'Saved!' : 'Save Changes'}
            </button>
          </div>
        )}
      </form>
    </div>
  )
}
