import { useEffect, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import AuthLayout from '../../components/auth/auth-layout'
import { Loader2, AlertTriangle } from 'lucide-react'

export default function AuthCallback() {
  const { handleGoogleCallback } = useAuth()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const [error, setError] = useState('')

  useEffect(() => {
    const code = searchParams.get('code')
    if (!code) {
      setError('No authorization code received')
      return
    }

    let cancelled = false

    async function exchange() {
      const { error } = await handleGoogleCallback(code)
      if (cancelled) return
      if (error) {
        setError(error.message)
        return
      }
      navigate('/admin', { replace: true })
    }

    exchange()
    return () => { cancelled = true }
  }, [searchParams, handleGoogleCallback, navigate])

  if (error) {
    return (
      <AuthLayout title="Authentication failed" subtitle="Something went wrong">
        <div className="flex flex-col items-center gap-4 py-4 text-center">
          <AlertTriangle className="h-12 w-12 text-amber-400" />
          <p className="text-sm text-slate-300">{error}</p>
          <button
            onClick={() => navigate('/sign-in')}
            className="mt-2 inline-flex items-center rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-blue-700"
          >
            Back to Sign In
          </button>
        </div>
      </AuthLayout>
    )
  }

  return (
    <AuthLayout title="Signing you in..." subtitle="Please wait while we complete authentication">
      <div className="flex flex-col items-center gap-4 py-8">
        <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
      </div>
    </AuthLayout>
  )
}
