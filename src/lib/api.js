const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080'

function withQuery(path, params) {
  if (!params) return path
  const query = new URLSearchParams(params).toString()
  return query ? `${path}?${query}` : path
}

export async function api(path, options = {}) {
  const {
    method = 'GET',
    body,
    token,
    headers = {},
    params,
    formData,
  } = options

  const requestHeaders = { ...headers }
  if (token) requestHeaders.Authorization = `Bearer ${token}`
  if (!formData) requestHeaders['Content-Type'] = 'application/json'

  const response = await fetch(`${API_BASE_URL}${withQuery(path, params)}`, {
    method,
    headers: requestHeaders,
    body: formData || (body ? JSON.stringify(body) : undefined),
  })

  const contentType = response.headers.get('content-type') || ''
  const isJSON = contentType.includes('application/json')
  const payload = isJSON ? await response.json() : await response.text()

  if (!response.ok) {
    const message = isJSON && payload?.error ? payload.error : `Request failed (${response.status})`
    throw new Error(message)
  }

  return payload
}
