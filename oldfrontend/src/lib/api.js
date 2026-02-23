const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8080'
const TOKEN_KEY = 'auth_token'
const ORG_KEY = 'active_org_id'

export function getActiveOrgId() {
  return localStorage.getItem(ORG_KEY)
}

export function setActiveOrgId(id) {
  if (id) localStorage.setItem(ORG_KEY, id)
  else localStorage.removeItem(ORG_KEY)
}

export async function api(path, { method = 'GET', body, token, params } = {}) {
  let url = `${API_URL}${path}`
  if (params) {
    const qs = new URLSearchParams(params).toString()
    if (qs) url += `?${qs}`
  }

  const headers = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`
  const orgId = getActiveOrgId()
  if (orgId) headers['X-Org-Id'] = orgId

  const res = await fetch(url, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  })

  // Automatic token rotation — backend sends a fresh token when the
  // current one is near expiry.
  const newToken = res.headers.get('X-New-Token')
  if (newToken) {
    localStorage.setItem(TOKEN_KEY, newToken)
  }

  if (!res.ok) {
    const ct = res.headers.get('content-type') || ''
    if (ct.includes('application/json')) {
      const json = await res.json()
      const err = new Error(json.error || `API error ${res.status}`)
      err.status = res.status
      err.body = json
      throw err
    }
    const text = await res.text()
    const err = new Error(text || `API error ${res.status}`)
    err.status = res.status
    throw err
  }

  const ct = res.headers.get('content-type') || ''
  if (ct.includes('application/json')) return res.json()
  return res.text()
}
