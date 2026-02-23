import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import { Loader2, ArrowRight, Building2 } from 'lucide-react'

function slugify(str) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

export default function CreateOrg() {
  const { user, getToken, updateProfile, refreshOrg } = useAuth()
  const navigate = useNavigate()

  const emailPrefix = user?.email?.split('@')[0] || ''

  const [displayName, setDisplayName] = useState(emailPrefix)
  const [orgName, setOrgName] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (displayName) {
      setOrgName(`${displayName}'s workspace`)
    }
  }, [])

  function handleDisplayNameChange(val) {
    setDisplayName(val)
    setOrgName(val ? `${val}'s workspace` : '')
  }

  async function handleSubmit(e) {
    e.preventDefault()
    if (!orgName.trim()) return
    setSubmitting(true)
    setError('')

    try {
      if (displayName.trim() && displayName.trim() !== emailPrefix) {
        await updateProfile({ full_name: displayName.trim() })
      } else if (!displayName.trim()) {
        await updateProfile({ full_name: emailPrefix })
      }

      const slug = slugify(orgName.trim()) + '-' + Math.random().toString(36).slice(2, 6)
      const token = await getToken()
      await api('/onboarding/create-org', {
        method: 'POST',
        body: { name: orgName.trim(), slug },
        token,
      })

      await refreshOrg()
      navigate('/admin', { replace: true })
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.')
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 py-16">
      <div className="w-full max-w-md">
        {/* Header */}
        <div className="mb-8 text-center">
          <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-blue-600/10 text-blue-400">
            <Building2 className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold text-white">Welcome to WebCrft</h1>
          <p className="mt-2 text-sm text-slate-400">
            Set up your workspace to get started
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 space-y-5">
            {/* Display Name */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Your name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => handleDisplayNameChange(e.target.value)}
                placeholder={emailPrefix || 'Your name'}
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition"
              />
              <p className="mt-1 text-[11px] text-slate-600">
                This is how you&apos;ll appear across the app
              </p>
            </div>

            {/* Org Name */}
            <div>
              <label className="block text-xs font-medium text-slate-400 mb-1.5">
                Organization name
              </label>
              <input
                type="text"
                value={orgName}
                onChange={(e) => setOrgName(e.target.value)}
                placeholder="My workspace"
                required
                className="w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2.5 text-sm text-white placeholder-slate-500 outline-none focus:border-blue-500/50 transition"
              />
              <p className="mt-1 text-[11px] text-slate-600">
                You can rename this later
              </p>
            </div>
          </div>

          {error && (
            <p className="rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-400">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting || !orgName.trim()}
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
          >
            {submitting ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <>
                Get started
                <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  )
}
