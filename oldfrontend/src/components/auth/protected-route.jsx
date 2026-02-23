import { Navigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { Loader2 } from 'lucide-react'

function Spinner() {
  return (
    <div className="flex h-screen items-center justify-center bg-slate-950">
      <Loader2 className="h-8 w-8 animate-spin text-blue-500" />
    </div>
  )
}

export function ProtectedRoute({ children }) {
  const { user, loading } = useAuth()
  const location = useLocation()

  if (loading) return <Spinner />

  if (!user) {
    return <Navigate to="/sign-in" state={{ from: location }} replace />
  }

  return children
}

export function OrgRoute({ children }) {
  const { hasOrg, profileLoading, loading } = useAuth()

  if (loading || profileLoading || hasOrg === null) return <Spinner />

  if (!hasOrg) {
    return <Navigate to="/admin/create-org" replace />
  }

  return children
}

export function GuestRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) return <Spinner />

  if (user) {
    return <Navigate to="/admin" replace />
  }

  return children
}
