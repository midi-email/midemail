import { useState, useEffect } from 'react'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import { ChevronDown, Globe } from 'lucide-react'

export default function SitePicker({ value, onChange }) {
  const { user, session } = useAuth()
  const [sites, setSites] = useState([])
  const [open, setOpen] = useState(false)

  useEffect(() => {
    if (!user || !session?.access_token) return
    ;(async () => {
      try {
        const data = await api('/sites', { token: session.access_token })
        if (data) {
          setSites(data)
          if (!value && data.length > 0) onChange(data[0].id)
        }
      } catch (err) {
        console.error('Failed to load sites:', err)
      }
    })()
  }, [user])

  const selected = sites.find((s) => s.id === value)

  return (
    <div className="relative">
      <button
        onClick={() => setOpen(!open)}
        className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-white hover:bg-white/[0.06] transition w-full sm:min-w-[180px] sm:w-auto"
      >
        <Globe className="h-4 w-4 text-slate-400 shrink-0" />
        <span className="truncate flex-1 text-left">
          {selected ? selected.name : 'Select site...'}
        </span>
        <ChevronDown className={`h-4 w-4 text-slate-400 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className="absolute left-0 right-0 sm:right-auto top-full z-50 mt-1 sm:w-64 max-h-60 overflow-y-auto rounded-xl border border-white/10 bg-slate-900 shadow-2xl">
            {sites.length === 0 ? (
              <p className="px-4 py-3 text-sm text-slate-500">No sites found</p>
            ) : (
              sites.map((s) => (
                <button
                  key={s.id}
                  onClick={() => { onChange(s.id); setOpen(false) }}
                  className={`flex w-full items-center gap-3 px-4 py-2.5 text-sm transition hover:bg-white/5 ${
                    s.id === value ? 'text-blue-400 bg-blue-600/10' : 'text-slate-300'
                  }`}
                >
                  <Globe className="h-4 w-4 shrink-0" />
                  <div className="text-left min-w-0">
                    <p className="truncate font-medium">{s.name}</p>
                    <p className="text-[11px] text-slate-500 font-mono">/{s.slug}</p>
                  </div>
                  {s.status === 'published' && (
                    <span className="ml-auto h-2 w-2 rounded-full bg-emerald-400 shrink-0" />
                  )}
                </button>
              ))
            )}
          </div>
        </>
      )}
    </div>
  )
}
