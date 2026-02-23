import { useEffect, useState } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { api } from '../lib/api'

function useAdminData(path) {
  const { accessToken } = useAuth()
  const [state, setState] = useState({ loading: true, error: '', items: [] })

  useEffect(() => {
    let mounted = true
    async function load() {
      try {
        const data = await api(path, { token: accessToken })
        const key = Object.keys(data).find((item) => Array.isArray(data[item]))
        if (mounted) setState({ loading: false, error: '', items: key ? data[key] : [] })
      } catch (error) {
        if (mounted) setState({ loading: false, error: error.message, items: [] })
      }
    }
    load()
    return () => {
      mounted = false
    }
  }, [accessToken, path])

  return state
}

function ResourceList({ title, path, fields }) {
  const { loading, error, items } = useAdminData(path)
  if (loading) return <section className="card"><p>Loading {title.toLowerCase()}...</p></section>
  if (error) return <section className="card"><p className="error-text">{error}</p></section>

  return (
    <section className="card">
      <h3>{title}</h3>
      {!items.length ? <p>No records found.</p> : null}
      <ul className="compact-list">
        {items.map((item) => (
          <li key={item.id || item.email || item.organization_id}>
            {fields.map((field) => (
              <span key={field}><strong>{field}:</strong> {String(item[field] ?? '-')}</span>
            ))}
          </li>
        ))}
      </ul>
    </section>
  )
}

function AdminOverview() {
  return (
    <section className="card-grid">
      <article className="card">
        <h3>Operations</h3>
        <p>Use the navigation to manage domains, mailbox provisioning, team members, API keys, and webhook destinations.</p>
      </article>
      <article className="card">
        <h3>Data source</h3>
        <p>All admin views in this portal pull from real authenticated endpoints in the Go API.</p>
      </article>
    </section>
  )
}

export function AdminPortalPage() {
  return (
    <Routes>
      <Route path="/" element={<AdminOverview />} />
      <Route path="domains" element={<ResourceList title="Domains" path="/admin/domains" fields={['domain_name', 'is_active']} />} />
      <Route path="mailboxes" element={<ResourceList title="Mailboxes" path="/admin/mailboxes" fields={['email', 'display_name', 'is_active']} />} />
      <Route path="members" element={<ResourceList title="Members" path="/admin/members" fields={['email', 'full_name', 'role']} />} />
      <Route path="api-keys" element={<ResourceList title="API keys" path="/admin/api-keys" fields={['label', 'scopes', 'is_active']} />} />
      <Route path="webhooks" element={<ResourceList title="Webhooks" path="/admin/webhooks" fields={['url', 'event_filters', 'is_active']} />} />
      <Route path="*" element={<Navigate to="/admin" replace />} />
    </Routes>
  )
}
