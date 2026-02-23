import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Globe, Search, ArrowRight } from 'lucide-react'

const popularTlds = ['.com', '.co.za', '.net', '.io', '.dev', '.africa', '.store', '.app']

export default function DomainSearchSection() {
  const [query, setQuery] = useState('')
  const navigate = useNavigate()

  function handleSubmit(e) {
    e.preventDefault()
    const q = query.trim()
    if (!q) return
    navigate(`/admin/domains/search?q=${encodeURIComponent(q)}`)
  }

  function handleTldClick(tld) {
    const base = query.trim().split('.')[0] || 'mybusiness'
    const q = `${base}${tld}`
    navigate(`/admin/domains/search?q=${encodeURIComponent(q)}`)
  }

  return (
    <section className="relative py-16 sm:py-20">
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[500px] w-[500px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-violet-700/6 blur-3xl" />

      <div className="relative mx-auto max-w-3xl px-4 sm:px-6 lg:px-8 text-center">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-violet-500/20 bg-violet-500/10 px-3 py-1 text-xs font-medium text-violet-400 mb-4">
          <Globe className="h-3 w-3" />
          Domains
        </span>

        <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
          Find &amp; register your
          <br />
          <span className="text-slate-500">perfect domain</span>
        </h2>
        <p className="mt-4 text-slate-400 text-base sm:text-lg max-w-lg mx-auto leading-relaxed">
          Search hundreds of extensions — .com, .co.za, .io and more. Buy and manage everything from your dashboard.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 flex flex-col sm:flex-row gap-3 max-w-xl mx-auto">
          <div className="relative flex-1 group">
            <div className="absolute -inset-px rounded-xl bg-gradient-to-r from-violet-500/20 via-blue-500/20 to-violet-500/20 opacity-0 group-focus-within:opacity-100 transition-opacity" />
            <div className="relative flex items-center">
              <Globe className="absolute left-4 h-5 w-5 text-slate-500 pointer-events-none" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search for a domain name..."
                className="w-full rounded-xl border border-white/[0.08] bg-slate-900/80 backdrop-blur pl-12 pr-4 py-4 text-[15px] text-white placeholder-slate-500 outline-none focus:border-blue-500/30 transition"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={!query.trim()}
            className="flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-4 text-sm font-semibold text-white hover:bg-blue-500 disabled:opacity-40 transition shrink-0 shadow-lg shadow-blue-900/30 active:scale-95"
          >
            <Search className="h-4 w-4" />
            Search
          </button>
        </form>

        <div className="mt-5 flex flex-wrap justify-center gap-2">
          {popularTlds.map((tld) => (
            <button
              key={tld}
              onClick={() => handleTldClick(tld)}
              className="rounded-full border border-white/[0.07] bg-white/[0.03] px-3.5 py-1.5 text-xs text-slate-500 transition hover:border-blue-500/30 hover:text-slate-300 hover:bg-blue-500/[0.05] cursor-pointer"
            >
              {tld}
            </button>
          ))}
        </div>
      </div>
    </section>
  )
}
