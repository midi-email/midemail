import { Link } from 'react-router-dom'
import { ArrowRight, Sparkles, Zap, Globe, ImageIcon, Paperclip, Send, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../../context/auth-context'

/* ── Chat bubble components ── */
function AiMessage({ children }) {
  return (
    <div className="flex gap-2.5 items-start">
      <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-none flex items-center justify-center shadow-lg shadow-blue-900/40">
        <span className="text-[8px] font-black text-white">AI</span>
      </div>
      <div className="max-w-[88%] rounded-2xl rounded-tl-sm bg-slate-800 border border-white/[0.06] px-3.5 py-2.5 text-[12px] leading-relaxed text-slate-200 shadow-sm">
        {children}
      </div>
    </div>
  )
}

function UserMessage({ children }) {
  return (
    <div className="flex justify-end">
      <div className="max-w-[88%] rounded-2xl rounded-tr-sm bg-blue-600 px-3.5 py-2.5 text-[12px] leading-relaxed text-white shadow-lg shadow-blue-900/30">
        {children}
      </div>
    </div>
  )
}

function TypingIndicator() {
  return (
    <div className="flex gap-2.5 items-start">
      <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-none flex items-center justify-center shadow-lg shadow-blue-900/40">
        <span className="text-[8px] font-black text-white">AI</span>
      </div>
      <div className="rounded-2xl rounded-tl-sm bg-slate-800 border border-white/[0.06] px-3.5 py-3">
        <div className="flex gap-1.5 items-center">
          {[0, 1, 2].map((i) => (
            <span
              key={i}
              className="block h-1.5 w-1.5 rounded-full bg-blue-400"
              style={{ animation: `tdot 1s ease-in-out ${i * 0.2}s infinite` }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

function ToolCallBadge({ label }) {
  return (
    <div className="flex justify-start pl-8">
      <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/8 px-2.5 py-1 text-[10px] text-blue-400 font-mono">
        <Zap className="h-2.5 w-2.5" />
        {label}
      </span>
    </div>
  )
}

/* ── Standalone chat panel (right side on desktop, top on mobile) ── */
function ChatPanel() {
  return (
    <div className="relative w-full">
      {/* Glow */}
      <div className="absolute -inset-6 rounded-3xl bg-blue-600/8 blur-3xl pointer-events-none" />

      <div className="relative rounded-2xl overflow-hidden border border-white/[0.09] shadow-2xl shadow-black/60 bg-slate-900">
        {/* Chat header */}
        <div className="flex items-center gap-3 px-4 py-3 bg-slate-800/90 border-b border-white/[0.07]">
          <div className="h-7 w-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-none flex items-center justify-center shadow-lg">
            <span className="text-[9px] font-black text-white">AI</span>
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-xs font-semibold text-white leading-none">AI Assistant</p>
            <div className="flex items-center gap-1.5 mt-0.5">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] text-slate-500">online · building websites</span>
            </div>
          </div>
          <Sparkles className="h-4 w-4 text-blue-500 shrink-0" />
        </div>

        {/* Messages */}
        <div className="px-4 py-4 space-y-3 bg-slate-950/60">
          <UserMessage>Build a cafe website for Coastal Café. Modern, warm, dark theme. Include menu and contact form.</UserMessage>
          <ToolCallBadge label="create_site()" />
          <AiMessage>
            Done! Built <strong className="text-white">Coastal Café</strong> — warm hero, full menu grid, and a contact form. ☕ Ready to preview.
          </AiMessage>
          <UserMessage>Make the hero full-screen and add a gallery using my uploaded photos</UserMessage>
          <ToolCallBadge label="list_media()" />
          <TypingIndicator />
        </div>

        {/* Generated site peek */}
        <div className="border-t border-white/[0.06] bg-slate-900">
          <div className="flex items-center gap-2 px-4 py-2 border-b border-white/[0.05]">
            <div className="flex gap-1.5">
              <div className="h-2 w-2 rounded-full bg-red-500/50" />
              <div className="h-2 w-2 rounded-full bg-amber-500/50" />
              <div className="h-2 w-2 rounded-full bg-emerald-500/50" />
            </div>
            <div className="flex-1 rounded bg-slate-800 px-2 py-0.5 text-[10px] font-mono text-slate-500 truncate">
              coastal-cafe.webcrft.com
            </div>
            <span className="rounded border border-blue-500/30 bg-blue-600/15 px-1.5 py-0.5 text-[9px] font-bold text-blue-400">LIVE</span>
          </div>
          {/* Mini site preview */}
          <div className="bg-white overflow-hidden" style={{ height: 120 }}>
            <div className="bg-gradient-to-r from-amber-950 via-stone-900 to-[#1a1008] px-4 py-3 flex items-end" style={{ height: 80 }}>
              <div>
                <p className="text-amber-400 text-[8px] uppercase tracking-widest mb-0.5">Est. 2019 · Cape Town</p>
                <p className="text-white font-extrabold text-xs leading-tight">Where Every Sip<br />Tells a Story</p>
              </div>
              <button className="ml-auto mb-0.5 rounded bg-amber-500 px-2 py-1 text-[8px] font-bold text-black">Reserve</button>
            </div>
            <div className="px-3 py-2 bg-stone-50 flex gap-1.5">
              {['bg-amber-100', 'bg-stone-200', 'bg-green-100', 'bg-amber-50'].map((c, i) => (
                <div key={i} className={`flex-1 rounded ${c} py-2`} />
              ))}
            </div>
          </div>
        </div>

        {/* Input bar */}
        <div className="px-4 py-3 border-t border-white/[0.06] bg-slate-900/80">
          <div className="flex items-center gap-2 rounded-xl bg-slate-800 border border-white/[0.07] pl-3 pr-2 py-2.5">
            <Paperclip className="h-3.5 w-3.5 text-slate-600 flex-shrink-0" />
            <span className="text-[11px] text-slate-500 flex-1">Ask AI anything about your site…</span>
            <button className="h-7 w-7 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-900/50">
              <Send className="h-3.5 w-3.5 text-white" />
            </button>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes tdot {
          0%,100% { transform: translateY(0); opacity: .35 }
          50% { transform: translateY(-4px); opacity: 1 }
        }
      `}</style>
    </div>
  )
}

/* ── Example prompts ── */
const prompts = [
  'Build a dental clinic site',
  'Add a contact form with file upload',
  'Create a new pricing page',
  'Upload photos to my gallery',
  'Edit the raw HTML of my hero section',
  'Add an email submission form',
]

export default function Hero() {
  const { user, loading } = useAuth()
  const loggedIn = !loading && !!user

  return (
    <section className="relative overflow-x-hidden px-4 pt-20 pb-16 sm:px-6 sm:pt-24 lg:px-8 lg:pt-28 lg:pb-20">
      <div className="relative z-10 mx-auto max-w-6xl">

        <div className="flex flex-col-reverse gap-10 lg:flex-row lg:items-center lg:gap-16">

          {/* ── LEFT: text + CTAs ── */}
          <div className="flex-1 min-w-0 flex flex-col items-center text-center lg:items-start lg:text-left">

            {/* Badge */}
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-4 py-1.5 backdrop-blur-sm">
              <Sparkles className="h-3.5 w-3.5 text-emerald-400" />
              <span className="text-xs font-medium text-emerald-300">Low-Cost AI Website Builder — from R39.99/mo</span>
            </div>

            {/* Headline */}
            <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl md:text-6xl leading-[1.08]">
              Build &amp; manage your site
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-indigo-400 bg-clip-text text-transparent">
                from a single chat
              </span>
            </h1>

            <p className="mt-5 max-w-lg text-base text-slate-400 sm:text-lg leading-relaxed">
              The affordable AI website builder that does it all. Add pages, forms with email &amp; file submissions, media management, buy domains, and even raw code editing — all through one central chat. No drag-and-drop. No steep learning curve.
            </p>

            {/* CTAs */}
            <div className="mt-7 flex w-full flex-col gap-3 sm:flex-row sm:justify-center lg:justify-start">
              {loggedIn ? (
                <Link
                  to="/admin"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-900/40 transition hover:bg-blue-500 active:scale-95"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Go to Dashboard
                </Link>
              ) : (
                <Link
                  to="/sign-up"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-900/40 transition hover:bg-blue-500 active:scale-95"
                >
                  <Sparkles className="h-4 w-4" />
                  Start chatting free
                </Link>
              )}
              <a
                href="#how-it-works"
                className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-7 py-3.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-95"
              >
                See how it works
                <ArrowRight className="h-4 w-4" />
              </a>
            </div>

            {/* Example prompt chips */}
            <div className="mt-6 flex flex-wrap justify-center lg:justify-start gap-2">
              {prompts.map((p) => (
                <span
                  key={p}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/[0.07] bg-white/[0.03] px-3 py-1 text-xs text-slate-500 transition hover:border-blue-500/30 hover:text-slate-300 cursor-default"
                >
                  <span className="text-blue-600 text-[10px]">›</span>
                  {p}
                </span>
              ))}
            </div>

            {/* Stats */}
            <div className="mt-7 flex flex-wrap justify-center lg:justify-start gap-5 sm:gap-6">
              {[
                { icon: Zap, value: 'R39.99/mo', label: 'Starting price' },
                { icon: Globe, value: '<10s', label: 'Build time' },
                { icon: Sparkles, value: '99.9%', label: 'Uptime' },
              ].map(({ icon: Icon, value, label }) => (
                <div key={label} className="flex items-center gap-2">
                  <Icon className="h-4 w-4 text-blue-400" />
                  <span className="text-sm font-bold text-white">{value}</span>
                  <span className="text-sm text-slate-500">{label}</span>
                </div>
              ))}
            </div>
          </div>

          {/* ── RIGHT: Chat mock (shown FIRST on mobile via flex-col-reverse) ── */}
          <div className="w-full lg:w-[480px] xl:w-[520px] shrink-0">
            <ChatPanel />
          </div>

        </div>

        {/* Made by South Africans */}
        <div className="mt-10 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
          <span aria-label="South African flag">🇿🇦</span>
          <span>Made in South Africa</span>
        </div>
      </div>
    </section>
  )
}
