import { useState, useEffect, useCallback } from 'react'
import { useNavigate, useLocation, Navigate } from 'react-router-dom'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import {
  Mail, Plus, Trash2, Edit, ChevronLeft, Loader2, X,
  FileText, Eye, Settings, ToggleLeft, ToggleRight,
  Copy, Check, Inbox, Paperclip, AlertCircle, RefreshCw,
} from 'lucide-react'

// ─── Helpers ────────────────────────────────────────────────────────────────

function fmtDate(iso) {
  if (!iso) return '—'
  return new Date(iso).toLocaleString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  })
}

function StatusBadge({ active }) {
  return active
    ? <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium bg-emerald-500/10 text-emerald-400">active</span>
    : <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] font-medium bg-slate-500/10 text-slate-400">inactive</span>
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false)
  function copy() {
    navigator.clipboard.writeText(text).then(() => {
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    })
  }
  return (
    <button onClick={copy} className="ml-1.5 text-slate-500 hover:text-slate-300 transition-colors">
      {copied ? <Check size={13} className="text-emerald-400" /> : <Copy size={13} />}
    </button>
  )
}

// ─── Multi-email input ───────────────────────────────────────────────────────

function EmailTagInput({ emails, onChange }) {
  const [inputVal, setInputVal] = useState('')

  function isValidEmail(e) {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e.trim())
  }

  function addEmail(raw) {
    const trimmed = raw.trim().toLowerCase()
    if (!trimmed) return
    if (!isValidEmail(trimmed)) return
    if (emails.includes(trimmed)) { setInputVal(''); return }
    onChange([...emails, trimmed])
    setInputVal('')
  }

  function handleKey(e) {
    if (e.key === 'Enter' || e.key === ',' || e.key === ' ') {
      e.preventDefault()
      addEmail(inputVal)
    } else if (e.key === 'Backspace' && !inputVal && emails.length > 0) {
      onChange(emails.slice(0, -1))
    }
  }

  function handleBlur() {
    if (inputVal.trim()) addEmail(inputVal)
  }

  function remove(email) {
    onChange(emails.filter(e => e !== email))
  }

  return (
    <div
      className="flex flex-wrap gap-1.5 items-center rounded-lg border border-slate-700 bg-slate-800 px-2.5 py-2 focus-within:border-blue-500 cursor-text"
      onClick={e => e.currentTarget.querySelector('input')?.focus()}
    >
      {emails.map(email => (
        <span key={email} className="inline-flex items-center gap-1 rounded-md bg-blue-600/20 border border-blue-500/30 px-2 py-0.5 text-xs text-blue-300">
          {email}
          <button type="button" onClick={() => remove(email)} className="text-blue-400/70 hover:text-white transition-colors">
            <X size={10} />
          </button>
        </span>
      ))}
      <input
        value={inputVal}
        onChange={e => setInputVal(e.target.value)}
        onKeyDown={handleKey}
        onBlur={handleBlur}
        placeholder={emails.length === 0 ? 'owner@example.com, team@example.com…' : 'Add another…'}
        className="flex-1 min-w-[160px] bg-transparent text-sm text-white placeholder-slate-500 outline-none"
      />
    </div>
  )
}

// ─── Field type options ──────────────────────────────────────────────────────

const FIELD_TYPES = ['text', 'email', 'tel', 'textarea', 'select', 'checkbox']

function FieldEditor({ fields, onChange }) {
  function add() {
    onChange([...fields, { name: '', label: '', type: 'text', required: false, placeholder: '' }])
  }

  function update(i, patch) {
    const next = fields.map((f, idx) => idx === i ? { ...f, ...patch } : f)
    onChange(next)
  }

  function remove(i) {
    onChange(fields.filter((_, idx) => idx !== i))
  }

  return (
    <div className="space-y-3">
      {fields.map((f, i) => (
        <div key={i} className="rounded-lg border border-slate-700 bg-slate-800/50 p-3 space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-slate-400">Field {i + 1}</span>
            <button onClick={() => remove(i)} className="text-slate-500 hover:text-red-400 transition-colors">
              <X size={14} />
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Name (key)</label>
              <input
                value={f.name}
                onChange={e => update(i, { name: e.target.value.toLowerCase().replace(/\s+/g, '_') })}
                placeholder="field_name"
                className="w-full rounded-md border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Label</label>
              <input
                value={f.label}
                onChange={e => update(i, { label: e.target.value })}
                placeholder="Your Name"
                className="w-full rounded-md border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Type</label>
              <select
                value={f.type}
                onChange={e => update(i, { type: e.target.value })}
                className="w-full rounded-md border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
              >
                {FIELD_TYPES.map(t => <option key={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-[11px] text-slate-500 mb-1">Placeholder</label>
              <input
                value={f.placeholder || ''}
                onChange={e => update(i, { placeholder: e.target.value })}
                placeholder="optional"
                className="w-full rounded-md border border-slate-600 bg-slate-900 px-2.5 py-1.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
              />
            </div>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={f.required} onChange={e => update(i, { required: e.target.checked })} className="accent-blue-500" />
            <span className="text-xs text-slate-400">Required</span>
          </label>
        </div>
      ))}
      <button onClick={add} className="flex items-center gap-1.5 text-xs text-blue-400 hover:text-blue-300 transition-colors">
        <Plus size={13} /> Add field
      </button>
    </div>
  )
}

// ─── Form Modal ──────────────────────────────────────────────────────────────

function FormModal({ form, siteId, token, onClose, onSaved }) {
  const isEdit = !!form
  const [data, setData] = useState({
    name: form?.name || '',
    slug: form?.slug || '',
    recipient_emails: form?.recipient_emails || [],
    subject_template: form?.subject_template || 'New submission from {{form_name}}',
    reply_to_field: form?.reply_to_field || '',
    body_template_html: form?.body_template_html || '',
    body_template_text: form?.body_template_text || '',
    fields: form?.fields || [],
    allow_attachments: form?.allow_attachments ?? false,
    max_attachments: form?.max_attachments ?? 3,
    success_message: form?.success_message || 'Thank you! Your message has been sent.',
    is_active: form?.is_active ?? true,
  })
  const [tab, setTab] = useState('basic')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  function set(key, val) {
    setData(d => ({ ...d, [key]: val }))
    if (key === 'name' && !isEdit) {
      setData(d => ({
        ...d,
        name: val,
        slug: val.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, ''),
      }))
    }
  }

  async function save() {
    setError('')
    if (!data.name.trim() || !data.slug.trim()) {
      setError('Name and slug are required.')
      return
    }
    if (!data.recipient_emails || data.recipient_emails.length === 0) {
      setError('At least one recipient email is required.')
      return
    }
    setSaving(true)
    try {
      const payload = { ...data, site_id: siteId }
      if (isEdit) {
        await api(`/forms/admin/forms/${form.id}`, { method: 'PUT', body: payload, token })
      } else {
        await api('/forms/admin/forms', { method: 'POST', body: payload, token })
      }
      onSaved()
    } catch (e) {
      setError(e.message || 'Save failed')
    }
    setSaving(false)
  }

  const tabs = ['basic', 'fields', 'template', 'settings']

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/60 sm:p-4">
      <div className="w-full max-w-2xl rounded-t-xl sm:rounded-xl border border-slate-700 bg-slate-900 shadow-2xl flex flex-col max-h-[95vh] sm:max-h-[90vh]">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <h2 className="text-base font-semibold text-white">{isEdit ? 'Edit form' : 'New form'}</h2>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors"><X size={18} /></button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-slate-800 px-6">
          {tabs.map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`py-2.5 px-3 text-xs font-medium capitalize border-b-2 transition-colors ${
                tab === t ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-white'
              }`}
            >
              {t}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
          {tab === 'basic' && (
            <>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Form name *</label>
                  <input value={data.name} onChange={e => set('name', e.target.value)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    placeholder="Contact Us" />
                </div>
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Slug *</label>
                  <input value={data.slug} onChange={e => set('slug', e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))}
                    className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                    placeholder="contact" />
                </div>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">
                  Recipients *
                  <span className="ml-1 font-normal text-slate-500">(press Enter or comma to add)</span>
                </label>
                <EmailTagInput
                  emails={data.recipient_emails}
                  onChange={v => set('recipient_emails', v)}
                />
                {data.recipient_emails.length > 1 && (
                  <p className="mt-1 text-[11px] text-slate-500">
                    Each submission will be sent to all {data.recipient_emails.length} addresses.
                  </p>
                )}
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Reply-to field</label>
                <input value={data.reply_to_field} onChange={e => set('reply_to_field', e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  placeholder="email (field name whose value becomes the reply-to)" />
                <p className="mt-1 text-[11px] text-slate-500">Set to the name of an email-type field so you can reply directly to the submitter.</p>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Success message</label>
                <input value={data.success_message} onChange={e => set('success_message', e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  placeholder="Thank you! Your message has been sent." />
              </div>
            </>
          )}

          {tab === 'fields' && (
            <div>
              <p className="text-xs text-slate-400 mb-3">Define the fields visitors fill in when submitting this form.</p>
              <FieldEditor fields={data.fields} onChange={v => set('fields', v)} />
            </div>
          )}

          {tab === 'template' && (
            <>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Subject template</label>
                <input value={data.subject_template} onChange={e => set('subject_template', e.target.value)}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
                  placeholder="New submission from {{form_name}}" />
                <p className="mt-1 text-[11px] text-slate-500">Use <code className="text-slate-300">{'{{field_name}}'}</code> placeholders.</p>
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">HTML body template</label>
                <textarea value={data.body_template_html} onChange={e => set('body_template_html', e.target.value)}
                  rows={8}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  placeholder="Leave blank for auto-generated table layout" />
              </div>
              <div>
                <label className="block text-xs text-slate-400 mb-1.5">Plain-text body template</label>
                <textarea value={data.body_template_text} onChange={e => set('body_template_text', e.target.value)}
                  rows={5}
                  className="w-full rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white placeholder-slate-500 focus:outline-none focus:border-blue-500 font-mono"
                  placeholder="Leave blank for auto-generated plain text" />
              </div>
            </>
          )}

          {tab === 'settings' && (
            <>
              <div className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-white">Allow file attachments</p>
                  <p className="text-xs text-slate-400 mt-0.5">Visitors can include storage bucket URLs as attachments.</p>
                </div>
                <button onClick={() => set('allow_attachments', !data.allow_attachments)} className="text-slate-400 hover:text-white transition-colors">
                  {data.allow_attachments ? <ToggleRight size={28} className="text-blue-400" /> : <ToggleLeft size={28} />}
                </button>
              </div>
              {data.allow_attachments && (
                <div>
                  <label className="block text-xs text-slate-400 mb-1.5">Max attachments</label>
                  <input type="number" min={1} max={20} value={data.max_attachments}
                    onChange={e => set('max_attachments', parseInt(e.target.value) || 1)}
                    className="w-24 rounded-lg border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-white focus:outline-none focus:border-blue-500" />
                </div>
              )}
              <div className="flex items-center justify-between rounded-lg border border-slate-700 bg-slate-800/50 px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-white">Active</p>
                  <p className="text-xs text-slate-400 mt-0.5">Inactive forms reject submissions with 404.</p>
                </div>
                <button onClick={() => set('is_active', !data.is_active)} className="text-slate-400 hover:text-white transition-colors">
                  {data.is_active ? <ToggleRight size={28} className="text-blue-400" /> : <ToggleLeft size={28} />}
                </button>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {error && (
          <div className="mx-6 mb-2 flex items-center gap-2 rounded-lg bg-red-500/10 border border-red-500/20 px-3 py-2 text-xs text-red-400">
            <AlertCircle size={13} /> {error}
          </div>
        )}
        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-slate-800">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-white transition-colors">Cancel</button>
          <button onClick={save} disabled={saving}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-sm font-medium text-white transition-colors disabled:opacity-50">
            {saving && <Loader2 size={14} className="animate-spin" />}
            {isEdit ? 'Save changes' : 'Create form'}
          </button>
        </div>
      </div>
    </div>
  )
}

// ─── Submission detail ────────────────────────────────────────────────────────

function SubmissionDetail({ submission, onClose }) {
  const data   = submission.data   || {}
  const files  = submission.file_urls || []
  const fields = submission.form_fields || []

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-xl border border-slate-700 bg-slate-900 shadow-2xl flex flex-col max-h-[85vh]">
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
          <div>
            <h2 className="text-base font-semibold text-white">Submission</h2>
            <p className="text-xs text-slate-400 mt-0.5">{submission.form_name} · {fmtDate(submission.created_at)}</p>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-white transition-colors"><X size={18} /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-6 py-4 space-y-3">
          {/* Fields in declared order, then any extras */}
          {(() => {
            const declared = fields.map(f => f.name)
            const extra = Object.keys(data).filter(k => !declared.includes(k))
            const allKeys = [...declared.filter(k => k in data), ...extra]
            return allKeys.map(key => {
              const field = fields.find(f => f.name === key)
              const label = field?.label || key
              return (
                <div key={key} className="rounded-lg border border-slate-800 bg-slate-800/40 px-4 py-3">
                  <p className="text-[11px] text-slate-500 mb-1">{label}</p>
                  <p className="text-sm text-white whitespace-pre-wrap break-words">{String(data[key] ?? '')}</p>
                </div>
              )
            })
          })()}

          {files.length > 0 && (
            <div>
              <p className="text-xs font-medium text-slate-400 mb-2 flex items-center gap-1.5"><Paperclip size={12} /> Attached files</p>
              <div className="space-y-2">
                {files.map((f, i) => (
                  <div key={i} className="flex items-center justify-between rounded-lg border border-slate-800 bg-slate-800/40 px-4 py-2.5">
                    <div className="min-w-0">
                      <p className="text-sm text-white truncate">{f.filename || 'file'}</p>
                      {f.mime_type && <p className="text-[11px] text-slate-500">{f.mime_type}</p>}
                    </div>
                    <a href={f.url} target="_blank" rel="noreferrer"
                      className="ml-3 flex-shrink-0 text-xs text-blue-400 hover:text-blue-300 transition-colors">
                      Open
                    </a>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="rounded-lg border border-slate-800 bg-slate-800/20 px-4 py-3 text-[11px] text-slate-500 space-y-1">
            <p>IP: {submission.ip_address || '—'}</p>
            {submission.user_agent && <p className="truncate">UA: {submission.user_agent}</p>}
          </div>
        </div>
        <div className="flex justify-end px-6 py-4 border-t border-slate-800">
          <button onClick={onClose} className="px-4 py-2 rounded-lg text-sm text-slate-400 hover:text-white transition-colors">Close</button>
        </div>
      </div>
    </div>
  )
}

// ─── Submissions list view ────────────────────────────────────────────────────

function SubmissionsView({ siteId, form, token, onBack }) {
  const [submissions, setSubmissions] = useState([])
  const [total, setTotal]             = useState(0)
  const [loading, setLoading]         = useState(true)
  const [offset, setOffset]           = useState(0)
  const [detail, setDetail]           = useState(null)
  const limit = 25

  const load = useCallback(async (off = 0) => {
    setLoading(true)
    try {
      const d = await api('/forms/admin/submissions', {
        token,
        params: { site_id: siteId, form_id: form.id, limit, offset: off },
      })
      setSubmissions(d.submissions || [])
      setTotal(d.total || 0)
      setOffset(off)
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [siteId, form.id, token])

  useEffect(() => { load(0) }, [load])

  return (
    <div>
      {detail && <SubmissionDetail submission={detail} onClose={() => setDetail(null)} />}

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-slate-400 hover:text-white transition-colors">
          <ChevronLeft size={16} /> Back
        </button>
        <h2 className="text-base sm:text-lg font-semibold text-white truncate">{form.name} — Submissions</h2>
        <span className="text-xs text-slate-500">{total} total</span>
        <button onClick={() => load(offset)} className="ml-auto text-slate-400 hover:text-white transition-colors">
          <RefreshCw size={14} />
        </button>
      </div>

      {loading
        ? <div className="flex justify-center py-12"><Loader2 size={20} className="animate-spin text-slate-500" /></div>
        : submissions.length === 0
          ? (
            <div className="flex flex-col items-center justify-center py-16 text-slate-500">
              <Inbox size={32} className="mb-3 opacity-40" />
              <p className="text-sm">No submissions yet</p>
            </div>
          )
          : (
            <div className="rounded-xl border border-slate-800 overflow-x-auto">
              <table className="w-full text-sm min-w-[480px]">
                <thead>
                  <tr className="border-b border-slate-800 bg-slate-900/60">
                    <th className="text-left px-4 py-3 text-xs font-medium text-slate-400">Date</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-slate-400">Preview</th>
                    <th className="text-left px-4 py-3 text-xs font-medium text-slate-400 hidden sm:table-cell">Files</th>
                    <th className="px-4 py-3" />
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {submissions.map(s => {
                    const preview = Object.values(s.data || {}).slice(0, 2).join(' · ').slice(0, 80)
                    const fileCount = (s.file_urls || []).length
                    return (
                      <tr key={s.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-4 py-3 text-slate-400 text-xs whitespace-nowrap">{fmtDate(s.created_at)}</td>
                        <td className="px-4 py-3 text-slate-300 max-w-xs truncate">{preview || '—'}</td>
                        <td className="px-4 py-3 text-slate-400 text-xs hidden sm:table-cell">
                          {fileCount > 0 && (
                            <span className="flex items-center gap-1"><Paperclip size={12} />{fileCount}</span>
                          )}
                        </td>
                        <td className="px-4 py-3 text-right">
                          <button onClick={() => setDetail(s)}
                            className="text-xs text-blue-400 hover:text-blue-300 transition-colors">
                            View
                          </button>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
              {total > limit && (
                <div className="flex items-center justify-between px-4 py-3 border-t border-slate-800 text-xs text-slate-400">
                  <span>{offset + 1}–{Math.min(offset + limit, total)} of {total}</span>
                  <div className="flex gap-2">
                    <button disabled={offset === 0} onClick={() => load(offset - limit)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                      Prev
                    </button>
                    <button disabled={offset + limit >= total} onClick={() => load(offset + limit)}
                      className="px-2 py-1 rounded bg-slate-800 hover:bg-slate-700 disabled:opacity-40 disabled:cursor-not-allowed transition-colors">
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>
          )
      }
    </div>
  )
}

// ─── Forms list view ─────────────────────────────────────────────────────────

function FormsView({ siteId, siteSlug, token, onViewSubmissions }) {
  const [forms, setForms]   = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal]   = useState(null) // null | 'new' | form object
  const [deleting, setDeleting] = useState(null)

  const load = useCallback(async () => {
    setLoading(true)
    try {
      const d = await api('/forms/admin/forms', { token, params: { site_id: siteId } })
      setForms(d.forms || [])
    } catch (e) { console.error(e) }
    setLoading(false)
  }, [siteId, token])

  useEffect(() => { load() }, [load])

  async function del(id) {
    if (!confirm('Delete this form and all its submissions?')) return
    setDeleting(id)
    try {
      await api(`/forms/admin/forms/${id}`, { method: 'DELETE', token })
      setForms(prev => prev.filter(f => f.id !== id))
    } catch (e) { alert(e.message || 'Delete failed') }
    setDeleting(null)
  }

  const submitUrl = (slug) =>
    `${window.location.origin.replace(/:\d+$/, ':8000')}/forms/submit/${siteSlug}/${slug}`

  return (
    <div>
      {modal && (
        <FormModal
          form={modal === 'new' ? null : modal}
          siteId={siteId}
          token={token}
          onClose={() => setModal(null)}
          onSaved={() => { setModal(null); load() }}
        />
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
        <div>
          <h2 className="text-lg font-semibold text-white">Email Forms</h2>
          <p className="text-xs text-slate-400 mt-0.5">Contact forms that deliver to your inbox.</p>
        </div>
        <button onClick={() => setModal('new')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-sm font-medium text-white transition-colors self-start sm:self-auto shrink-0">
          <Plus size={15} /> New form
        </button>
      </div>

      {loading
        ? <div className="flex justify-center py-12"><Loader2 size={20} className="animate-spin text-slate-500" /></div>
        : forms.length === 0
          ? (
            <div className="flex flex-col items-center justify-center py-16 rounded-xl border border-dashed border-slate-700 text-slate-500">
              <Mail size={32} className="mb-3 opacity-40" />
              <p className="text-sm font-medium">No forms yet</p>
              <p className="text-xs mt-1">Create a form to start receiving submissions.</p>
              <button onClick={() => setModal('new')}
                className="mt-4 flex items-center gap-1.5 px-4 py-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-sm text-white transition-colors">
                <Plus size={14} /> New form
              </button>
            </div>
          )
          : (
            <div className="space-y-3">
              {forms.map(f => (
                <div key={f.id} className="rounded-xl border border-slate-800 bg-slate-900/60 p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="text-sm font-semibold text-white">{f.name}</h3>
                        <StatusBadge active={f.is_active} />
                        {f.allow_attachments && (
                          <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-medium bg-violet-500/10 text-violet-400">
                            <Paperclip size={10} /> attachments
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        → {(f.recipient_emails || []).join(', ') || '—'}
                      </p>
                      <div className="flex items-center gap-1 mt-1.5">
                        <code className="text-[11px] text-slate-500 truncate max-w-xs">{submitUrl(f.slug)}</code>
                        <CopyButton text={submitUrl(f.slug)} />
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button onClick={() => onViewSubmissions(f)}
                        className="flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                        <Inbox size={13} />
                        <span>{f.submission_count ?? 0}</span>
                      </button>
                      <button onClick={() => setModal(f)}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors">
                        <Edit size={14} />
                      </button>
                      <button onClick={() => del(f.id)} disabled={deleting === f.id}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-red-400 hover:bg-slate-800 transition-colors">
                        {deleting === f.id ? <Loader2 size={14} className="animate-spin" /> : <Trash2 size={14} />}
                      </button>
                    </div>
                  </div>

                  {(f.fields || []).length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {f.fields.map(field => (
                        <span key={field.name}
                          className="inline-flex items-center rounded px-1.5 py-0.5 text-[11px] bg-slate-800 text-slate-400">
                          {field.label || field.name}
                          {field.required && <span className="ml-0.5 text-red-400">*</span>}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )
      }
    </div>
  )
}

// ─── Site selector ───────────────────────────────────────────────────────────

function SiteSelector({ token, selectedSite, onSelect }) {
  const [sites, setSites]   = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    api('/sites', { token }).then(d => {
      setSites(d.sites || d || [])
      setLoading(false)
    }).catch(() => setLoading(false))
  }, [token])

  if (loading) return <div className="flex justify-center py-8"><Loader2 size={18} className="animate-spin text-slate-500" /></div>
  if (sites.length === 0) return <p className="text-sm text-slate-400 py-8 text-center">No sites found. Create a site first.</p>

  return (
    <div>
      <p className="text-sm text-slate-400 mb-4">Select a site to manage its forms:</p>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
        {sites.map(s => (
          <button key={s.id} onClick={() => onSelect(s)}
            className={`text-left rounded-xl border px-4 py-3 transition-colors ${
              selectedSite?.id === s.id
                ? 'border-blue-500 bg-blue-600/10 text-white'
                : 'border-slate-700 bg-slate-900/60 text-slate-300 hover:border-slate-600 hover:text-white'
            }`}>
            <p className="text-sm font-medium">{s.name}</p>
            <p className="text-xs text-slate-500 mt-0.5">{s.slug}</p>
          </button>
        ))}
      </div>
    </div>
  )
}

// ─── Main page ───────────────────────────────────────────────────────────────

export default function Forms() {
  const { token } = useAuth()
  const location  = useLocation()
  const navigate  = useNavigate()

  const params    = new URLSearchParams(location.search)
  const subPage   = params.get('view') || 'forms'  // 'forms' | 'submissions'

  const [selectedSite, setSelectedSite] = useState(null)
  const [viewForm, setViewForm]         = useState(null)

  function goSubmissions(form) {
    setViewForm(form)
    navigate(`/admin/forms?view=submissions`)
  }

  function goForms() {
    setViewForm(null)
    navigate(`/admin/forms`)
  }

  return (
    <div className="max-w-4xl mx-auto">
      {/* Page header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-blue-600/20">
          <Mail size={18} className="text-blue-400" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-white">Forms</h1>
          <p className="text-xs text-slate-400">Collect messages from your site visitors via email.</p>
        </div>
      </div>

      {!selectedSite
        ? <SiteSelector token={token} selectedSite={selectedSite} onSelect={setSelectedSite} />
        : (
          <div>
            {/* Site selector bar */}
            <div className="flex items-center gap-3 mb-6 pb-4 border-b border-slate-800">
              <button onClick={() => { setSelectedSite(null); goForms() }}
                className="text-xs text-slate-400 hover:text-white transition-colors flex items-center gap-1">
                <ChevronLeft size={13} /> Sites
              </button>
              <span className="text-slate-600">/</span>
              <span className="text-sm font-medium text-white">{selectedSite.name}</span>
              <span className="text-xs text-slate-500">({selectedSite.slug})</span>
            </div>

            {subPage === 'submissions' && viewForm
              ? <SubmissionsView siteId={selectedSite.id} form={viewForm} token={token} onBack={goForms} />
              : <FormsView siteId={selectedSite.id} siteSlug={selectedSite.slug} token={token} onViewSubmissions={goSubmissions} />
            }
          </div>
        )
      }
    </div>
  )
}
