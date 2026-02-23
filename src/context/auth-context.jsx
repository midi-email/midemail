import { createContext, useContext, useEffect, useState } from 'react'
import { api } from '../lib/api'

const AuthContext = createContext(null)

const ACCESS_KEY = 'midemail.access_token'
const REFRESH_KEY = 'midemail.refresh_token'
const USER_KEY = 'midemail.user'

function readInitialAuth() {
  const accessToken = localStorage.getItem(ACCESS_KEY) || ''
  const refreshToken = localStorage.getItem(REFRESH_KEY) || ''
  const userRaw = localStorage.getItem(USER_KEY)
  const user = userRaw ? JSON.parse(userRaw) : null
  return { accessToken, refreshToken, user }
}

export function AuthProvider({ children }) {
  const [state, setState] = useState(() => ({
    ...readInitialAuth(),
    loading: false,
    error: '',
  }))

  useEffect(() => {
    localStorage.setItem(ACCESS_KEY, state.accessToken || '')
    localStorage.setItem(REFRESH_KEY, state.refreshToken || '')
    if (state.user) {
      localStorage.setItem(USER_KEY, JSON.stringify(state.user))
    } else {
      localStorage.removeItem(USER_KEY)
    }
  }, [state.accessToken, state.refreshToken, state.user])

  async function signInWithEmail(email, password) {
    setState((prev) => ({ ...prev, loading: true, error: '' }))
    try {
      const data = await api('/auth/login', { method: 'POST', body: { email, password } })
      setState((prev) => ({
        ...prev,
        loading: false,
        user: data.user,
        accessToken: data.tokens.access_token,
        refreshToken: data.tokens.refresh_token,
      }))
      return data
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }))
      throw error
    }
  }

  async function signInWithGoogleCode(code) {
    setState((prev) => ({ ...prev, loading: true, error: '' }))
    try {
      const data = await api('/auth/google/callback', { params: { code } })
      setState((prev) => ({
        ...prev,
        loading: false,
        user: data.user,
        accessToken: data.tokens.access_token,
        refreshToken: data.tokens.refresh_token,
      }))
      return data
    } catch (error) {
      setState((prev) => ({ ...prev, loading: false, error: error.message }))
      throw error
    }
  }

  async function getGoogleLoginURL() {
    return api('/auth/google/url')
  }

  async function refreshAccessToken() {
    if (!state.refreshToken) return null
    const tokens = await api('/auth/refresh', {
      method: 'POST',
      body: { refresh_token: state.refreshToken },
    })
    setState((prev) => ({
      ...prev,
      accessToken: tokens.access_token,
      refreshToken: tokens.refresh_token,
    }))
    return tokens
  }

  function signOut() {
    setState({
      accessToken: '',
      refreshToken: '',
      user: null,
      loading: false,
      error: '',
    })
  }

  const value = {
    ...state,
    isAuthenticated: Boolean(state.accessToken),
    signInWithEmail,
    signInWithGoogleCode,
    getGoogleLoginURL,
    refreshAccessToken,
    signOut,
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside AuthProvider')
  return context
}
