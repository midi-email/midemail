import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/auth-context'

function GoogleIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-4 w-4 flex-shrink-0" aria-hidden="true">
      <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
      <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
      <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
      <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
    </svg>
  )
}

function EyeIcon({ open }) {
  return open ? (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" /><circle cx="12" cy="12" r="3" />
    </svg>
  ) : (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" /><line x1="1" y1="1" x2="23" y2="23" />
    </svg>
  )
}

function Field({ label, type, value, onChange, placeholder, autoComplete, action }) {
  return (
    <div>
      <label className="mb-1.5 block text-xs font-medium text-slate-400">{label}</label>
      <div className="relative">
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          autoComplete={autoComplete}
          required
          className="w-full rounded-xl border border-white/10 bg-slate-800/80 px-3.5 py-2.5 text-sm text-white placeholder-slate-600 outline-none transition focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20"
        />
        {action && (
          <button
            type="button"
            onClick={action.onClick}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-600 transition hover:text-slate-300"
            tabIndex={-1}
          >
            {action.icon}
          </button>
        )}
      </div>
    </div>
  )
}

export function SignInPage() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPw, setShowPw] = useState(false)
  const [loadingEmail, setLoadingEmail] = useState(false)
  const [loadingOAuth, setLoadingOAuth] = useState(false)
  const [error, setError] = useState('')

  const { signInWithEmail, getGoogleLoginURL } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const from = location.state?.from || '/mail'

  async function handleEmailSignIn(e) {
    e.preventDefault()
    setError('')
    setLoadingEmail(true)
    try {
      await signInWithEmail(email, password)
      navigate(from, { replace: true })
    } catch (err) {
      setError(err.message)
      setLoadingEmail(false)
    }
  }

  async function handleGoogleStart() {
    setError('')
    setLoadingOAuth(true)
    try {
      const data = await getGoogleLoginURL()
      window.location.href = data.url
    } catch (err) {
      setError(err.message)
      setLoadingOAuth(false)
    }
  }

  return (
    <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#060b17] px-4">
      {/* Background */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-32 left-1/2 h-96 w-96 -translate-x-1/2 rounded-full bg-blue-600/20 blur-3xl" />
        <div className="absolute bottom-0 right-0 h-72 w-72 rounded-full bg-indigo-600/15 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      <div className="relative w-full max-w-sm">
        {/* Brand */}
        <div className="mb-7 flex flex-col items-center gap-2">
          <Link to="/" className="flex items-center gap-2.5">
            <img src="/logo.svg" alt="Middl Mail" className="h-9 w-9" />
            <span className="text-lg font-bold tracking-wide text-white">Middl Mail</span>
          </Link>
          <p className="text-xs text-slate-600">by Webcrft Labs (Pty) Ltd</p>
        </div>

        {/* Card */}
        <div className="overflow-hidden rounded-2xl border border-white/[0.1] bg-slate-900/80 shadow-2xl shadow-black/60 backdrop-blur-sm">
          <div className="px-7 pb-6 pt-6">
            <h1 className="text-base font-bold text-white">Sign in to Middl Mail</h1>
            <p className="mt-1 text-xs text-slate-500">Access your mailboxes and admin portal.</p>

            {/* Email / password form */}
            <form onSubmit={handleEmailSignIn} className="mt-5 flex flex-col gap-3">
              <Field
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                autoComplete="email"
              />
              <Field
                label="Password"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                autoComplete="current-password"
                action={{ onClick: () => setShowPw((v) => !v), icon: <EyeIcon open={showPw} /> }}
              />
              <button
                type="submit"
                disabled={loadingEmail}
                className="mt-1 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-2.5 text-sm font-bold text-white shadow-lg shadow-blue-900/40 transition hover:bg-blue-500 active:scale-[0.98] disabled:opacity-60"
              >
                {loadingEmail && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />}
                {loadingEmail ? 'Signing in…' : 'Sign in'}
              </button>
            </form>

            {/* Divider */}
            <div className="my-4 flex items-center gap-3">
              <div className="h-px flex-1 bg-white/[0.08]" />
              <span className="text-[11px] text-slate-600">or</span>
              <div className="h-px flex-1 bg-white/[0.08]" />
            </div>

            {/* Google OAuth */}
            <button
              type="button"
              onClick={handleGoogleStart}
              disabled={loadingOAuth}
              className="flex w-full items-center justify-center gap-2.5 rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-semibold text-slate-200 transition hover:bg-white/10 active:scale-[0.98] disabled:opacity-60"
            >
              {loadingOAuth
                ? <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                : <GoogleIcon />
              }
              {loadingOAuth ? 'Redirecting…' : 'Continue with Google'}
            </button>

            {/* Error */}
            {error && (
              <div className="mt-4 rounded-lg border border-red-500/20 bg-red-500/10 px-3 py-2.5 text-xs text-red-300">
                {error}
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="border-t border-white/[0.07] bg-slate-950/40 px-7 py-3.5">
            <p className="text-center text-[11px] text-slate-600">
              By signing in you agree to our{' '}
              <Link to="/docs/terms" className="text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline">Terms of Service</Link>
              {' '}and{' '}
              <Link to="/docs/privacy" className="text-slate-500 underline-offset-2 hover:text-slate-300 hover:underline">Privacy Policy</Link>.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
