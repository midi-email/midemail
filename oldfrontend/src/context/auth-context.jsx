import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { api, getActiveOrgId, setActiveOrgId } from '../lib/api'

const AuthContext = createContext(null)

const TOKEN_KEY = 'auth_token'

function getStoredToken() {
  return localStorage.getItem(TOKEN_KEY)
}

function storeToken(token) {
  localStorage.setItem(TOKEN_KEY, token)
}

function clearStoredToken() {
  localStorage.removeItem(TOKEN_KEY)
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  const [profile, setProfile] = useState(null)
  const [hasOrg, setHasOrg] = useState(null)
  const [profileLoading, setProfileLoading] = useState(false)

  const [orgs, setOrgs] = useState([])
  const [currentOrg, setCurrentOrg] = useState(null)

  const getToken = useCallback(() => {
    return getStoredToken()
  }, [])

  const loadOrgs = useCallback(async (token) => {
    try {
      const list = await api('/me/orgs', { token })
      setOrgs(list || [])
      const storedId = getActiveOrgId()
      const match = (list || []).find((o) => o.id === storedId)
      if (match) {
        setCurrentOrg(match)
      } else if (list?.length) {
        setCurrentOrg(list[0])
        setActiveOrgId(list[0].id)
      } else {
        setCurrentOrg(null)
        setActiveOrgId(null)
      }
    } catch {
      setOrgs([])
      setCurrentOrg(null)
    }
  }, [])

  const switchOrg = useCallback((org) => {
    setActiveOrgId(org.id)
    setCurrentOrg(org)
  }, [])

  const loadUserData = useCallback(async (token) => {
    const t = token || getStoredToken()
    if (!t) { setProfile(null); setHasOrg(false); return }

    setProfileLoading(true)
    try {
      const data = await api('/me', { token: t })
      const displayName = data.full_name?.trim() || data.email?.split('@')[0] || 'User'
      setUser({
        id: data.id,
        email: data.email,
        created_at: data.created_at,
      })
      setProfile({
        full_name: data.full_name || '',
        avatar_url: data.avatar_url || '',
        display_name: displayName,
      })
      setHasOrg(!!data.organization_id)
      await loadOrgs(t)
    } catch {
      clearStoredToken()
      setUser(null)
      setProfile(null)
      setHasOrg(false)
    } finally {
      setProfileLoading(false)
    }
  }, [loadOrgs])

  useEffect(() => {
    const token = getStoredToken()
    if (token) {
      loadUserData(token).finally(() => setLoading(false))
    } else {
      setLoading(false)
    }
  }, [loadUserData])

  const updateProfile = async (updates) => {
    if (!user) return { error: new Error('Not authenticated') }
    try {
      const token = getStoredToken()
      await api('/me', { method: 'PUT', body: updates, token })
      const displayName = updates.full_name?.trim() || user.email?.split('@')[0] || 'User'
      setProfile((prev) => ({
        ...prev,
        full_name: updates.full_name ?? prev?.full_name ?? '',
        avatar_url: updates.avatar_url ?? prev?.avatar_url ?? '',
        display_name: displayName,
      }))
      return { error: null }
    } catch (err) {
      return { error: err }
    }
  }

  const refreshOrg = async () => {
    if (!user) return
    try {
      const token = getStoredToken()
      const data = await api('/me', { token })
      setHasOrg(!!data.organization_id)
      await loadOrgs(token)
    } catch { /* ignore */ }
  }

  const signUp = async (email, password, metadata = {}) => {
    try {
      const result = await api('/auth/register', {
        method: 'POST',
        body: { email, password, full_name: metadata.full_name || '' },
      })
      if (result.error) {
        return { data: null, error: new Error(result.error) }
      }
      storeToken(result.token)
      setUser(result.user)
      await loadUserData(result.token)
      return { data: result, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  }

  const signIn = async (email, password) => {
    try {
      const result = await api('/auth/login', {
        method: 'POST',
        body: { email, password },
      })
      if (result.error) {
        return { data: null, error: new Error(result.error), locked: result.locked }
      }
      storeToken(result.token)
      setUser(result.user)
      await loadUserData(result.token)
      return { data: result, error: null }
    } catch (err) {
      const locked = err.body?.locked || false
      const retryAfter = err.body?.retry_after_minutes
      return { data: null, error: err, locked, retryAfter }
    }
  }

  const signOut = async () => {
    try {
      const token = getStoredToken()
      if (token) {
        await api('/auth/logout', { method: 'POST', token }).catch(() => {})
      }
    } finally {
      clearStoredToken()
      setUser(null)
      setProfile(null)
      setHasOrg(null)
    }
    return { error: null }
  }

  const resetPassword = async (email) => {
    try {
      const result = await api('/auth/forgot-password', {
        method: 'POST',
        body: { email },
      })
      if (result.error) {
        return { data: null, error: new Error(result.error) }
      }
      return { data: true, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  }

  const completePasswordReset = async (token, password) => {
    try {
      const result = await api('/auth/reset-password', {
        method: 'POST',
        body: { token, password },
      })
      if (result.error) {
        return { data: null, error: new Error(result.error) }
      }
      if (result.token) {
        storeToken(result.token)
        await loadUserData(result.token)
      }
      return { data: true, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  }

  const updatePassword = async (newPassword) => {
    try {
      const token = getStoredToken()
      const result = await api('/auth/change-password', {
        method: 'POST',
        body: { password: newPassword },
        token,
      })
      if (result.error) {
        return { data: null, error: new Error(result.error) }
      }
      return { data: true, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  }

  const getGoogleAuthUrl = async () => {
    try {
      const result = await api('/auth/google/url')
      if (result.error) return { url: null, error: result.error }
      return { url: result.url, error: null }
    } catch (err) {
      return { url: null, error: err.message }
    }
  }

  const handleGoogleCallback = async (code) => {
    try {
      const result = await api('/auth/google/callback', {
        method: 'POST',
        body: { code },
      })
      if (result.error) {
        return { data: null, error: new Error(result.error) }
      }
      storeToken(result.token)
      setUser(result.user)
      await loadUserData(result.token)
      return { data: result, error: null }
    } catch (err) {
      return { data: null, error: err }
    }
  }

  const value = {
    user,
    session: user ? { access_token: getStoredToken() } : null,
    loading,
    profile,
    hasOrg,
    profileLoading,
    orgs,
    currentOrg,
    switchOrg,
    getToken,
    updateProfile,
    refreshOrg,
    signUp,
    signIn,
    signOut,
    resetPassword,
    updatePassword,
    completePasswordReset,
    getGoogleAuthUrl,
    handleGoogleCallback,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider')
  }
  return context
}
