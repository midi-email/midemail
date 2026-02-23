import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import { Loader2, Building2, ArrowRight } from 'lucide-react'

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function NewOrg() {
  const { getToken, refreshOrg } = useAuth()
  const navigate = useNavigate()

  const [orgName, setOrgName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  async function handleSubmit(e) {
    e.preventDefault()
    if (!orgName.trim()) return
    setSubmitting(true)
    setError('')

    try {
      const slug = slugify(orgName.trim()) + '-' + Math.random().toString(36).slice(2, 6)
      const token = await getToken()
      await api('/onboarding/create-org', {
        method: 'POST',
        body: { name: orgName.trim(), slug },
        token,
      })

      await refreshOrg()
      navigate('/admin', { replace: true })
      window.location.reload()
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="mx-auto max-w-lg">
      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/10 text-blue-400">
          <Building2 className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">Create Organization</h1>
          <p className="text-xs text-slate-500">Set up a new workspace</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <label className="block text-xs font-medium text-slate-400 mb-1.5">
            Organization name
          </label>
          <input
            type="text"
            value={orgName}
            onChange={(e) => setOrgName(e.target.value)}
            placeholder="My workspace"
            required
            autoFocus
            className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition"
          />
          <p className="mt-1.5 text-[11px] text-slate-600">You can rename this later in organization settings</p>
        </div>

        {error && (
          <p className="mt-4 rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-400">
            {error}
          </p>
        )}

        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg px-4 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || !orgName.trim()}
            className="flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Create
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  )
}
