import { MessageSquare, Zap, Globe, Send, Sparkles } from 'lucide-react'

const steps = [
  {
    number: '01',
    icon: MessageSquare,
    title: 'Describe it in chat',
    description:
      'Open the AI chat and describe the website you need — your industry, style, sections, and tone. Plain English, no tech knowledge required.',
    detail: '"Build a gym website with pricing, class schedule, and a contact form with file uploads"',
    isQuote: true,
  },
  {
    number: '02',
    icon: Zap,
    title: 'AI builds it in seconds',
    description:
      'In under 10 seconds the AI generates a complete, responsive site with pages, forms, SEO meta tags, and styling. Then keep refining through conversation.',
    detail: 'Full HTML, responsive design, forms, SEO meta tags — generated in under 10 seconds.',
    isQuote: false,
  },
  {
    number: '03',
    icon: Globe,
    title: 'Manage everything from chat',
    description:
      'Add new pages, create forms with email and file submissions, upload and edit media, or switch to the raw code editor — all managed from one central chat. Publish instantly to a global CDN.',
    detail: 'Pages, forms, media, code editing — your entire site managed through conversation.',
    isQuote: false,
  },
]

function ChatVisual() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-white/[0.09] bg-slate-900 shadow-2xl shadow-black/50 overflow-hidden">
      {/* Chat header */}
      <div className="flex items-center gap-2.5 px-4 py-3 bg-slate-800/80 border-b border-white/[0.06]">
        <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-none flex items-center justify-center shadow">
          <span className="text-[8px] font-black text-white">AI</span>
        </div>
        <div>
          <p className="text-[11px] font-semibold text-white leading-none">AI Assistant</p>
          <div className="flex items-center gap-1 mt-0.5">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-[9px] text-slate-500">ready to build</span>
          </div>
        </div>
      </div>
      {/* Messages */}
      <div className="px-3.5 py-4 space-y-3">
        <div className="flex justify-end">
          <div className="rounded-2xl rounded-tr-sm bg-blue-600 px-3.5 py-2.5 text-[12px] text-white max-w-[88%] leading-relaxed shadow-lg shadow-blue-900/30">
            Build a gym website with pricing and class schedule
          </div>
        </div>
        <div className="flex justify-start pl-0.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/8 px-2.5 py-1 text-[10px] text-blue-400 font-mono">
            <Zap className="h-2.5 w-2.5" />
            create_site()
          </span>
        </div>
        <div className="flex gap-2.5 items-start">
          <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-none flex items-center justify-center shadow mt-0.5">
            <span className="text-[8px] font-black text-white">AI</span>
          </div>
          <div className="rounded-2xl rounded-tl-sm bg-slate-800 border border-white/[0.06] px-3.5 py-2.5 text-[12px] text-slate-200 max-w-[88%] leading-relaxed shadow-sm">
            Done! Built <strong className="text-white">FitCore Gym</strong> with hero, pricing table, class schedule &amp; contact. Ready to publish. 💪
          </div>
        </div>
        <div className="flex justify-end">
          <div className="rounded-2xl rounded-tr-sm bg-blue-600 px-3.5 py-2.5 text-[12px] text-white max-w-[88%] leading-relaxed shadow-lg shadow-blue-900/30">
            Make the hero image darker with a blue overlay
          </div>
        </div>
        <div className="flex gap-2.5 items-start">
          <div className="h-6 w-6 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-none flex items-center justify-center shadow mt-0.5 flex-none">
            <span className="text-[8px] font-black text-white">AI</span>
          </div>
          <div className="rounded-2xl rounded-tl-sm bg-slate-800 border border-white/[0.06] px-3.5 py-2.5 text-[12px] text-slate-200 max-w-[88%] leading-relaxed shadow-sm">
            Done — added a dark blue overlay to the hero. Looks sharp! ✨
          </div>
        </div>
      </div>
      {/* Input */}
      <div className="px-3.5 py-3 border-t border-white/[0.06] bg-slate-900/60">
        <div className="flex items-center gap-2 rounded-xl bg-slate-800 border border-white/[0.07] pl-3.5 pr-2 py-2.5">
          <span className="text-[11px] text-slate-500 flex-1">Keep editing through chat…</span>
          <button className="h-6 w-6 rounded-lg bg-blue-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-900/50">
            <Send className="h-3 w-3 text-white" />
          </button>
        </div>
      </div>
    </div>
  )
}

function GeneratingVisual() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-white/[0.09] bg-slate-900 shadow-2xl shadow-black/50 overflow-hidden">
      <div className="px-4 py-3 border-b border-white/[0.06] flex items-center gap-2.5 bg-slate-800/80">
        <div className="h-5 w-5 rounded bg-blue-600/20 border border-blue-500/30 flex items-center justify-center">
          <Zap className="h-3 w-3 text-blue-400" />
        </div>
        <span className="text-[12px] text-slate-200 font-medium">Building your site…</span>
        <span className="ml-auto text-[11px] text-blue-400 font-mono tabular-nums">8s</span>
      </div>
      <div className="p-4 space-y-3">
        {[
          { label: 'Layout & structure', done: true },
          { label: 'Copy & SEO meta tags', done: true },
          { label: 'Responsive styles', done: true },
          { label: 'Images & media', done: false, active: true },
          { label: 'Publishing assets', done: false },
        ].map(({ label, done, active }) => (
          <div key={label} className="flex items-center gap-3">
            <div className={`h-5 w-5 rounded-full flex items-center justify-center flex-shrink-0 transition-all ${
              done ? 'bg-blue-600 shadow-sm shadow-blue-900/50' : active ? 'border-2 border-blue-500' : 'border border-white/10 bg-white/5'
            }`}>
              {done && (
                <svg className="h-2.5 w-2.5 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3.5">
                  <path d="M5 13l4 4L19 7" />
                </svg>
              )}
              {active && <div className="h-2 w-2 rounded-full bg-blue-400 animate-pulse" />}
            </div>
            <span className={`text-[12px] leading-none ${done ? 'text-slate-500 line-through' : active ? 'text-white font-medium' : 'text-slate-600'}`}>
              {label}
            </span>
            {active && (
              <span className="ml-auto text-[10px] text-blue-500 font-mono animate-pulse">…</span>
            )}
          </div>
        ))}
      </div>
      <div className="px-4 pb-4">
        <div className="h-1.5 rounded-full bg-slate-800 overflow-hidden">
          <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-blue-600 to-blue-400 transition-all" />
        </div>
        <p className="mt-1.5 text-[10px] text-slate-600">72% complete</p>
      </div>
    </div>
  )
}

function LiveSiteVisual() {
  return (
    <div className="w-full max-w-sm rounded-2xl border border-white/[0.09] bg-slate-900 shadow-2xl shadow-black/50 overflow-hidden">
      <div className="flex items-center gap-2.5 px-4 py-2.5 bg-slate-800/80 border-b border-white/[0.06]">
        <div className="flex gap-1.5">
          {['bg-red-500/40', 'bg-amber-400/40', 'bg-emerald-500/40'].map((c, i) => (
            <div key={i} className={`h-2.5 w-2.5 rounded-full ${c}`} />
          ))}
        </div>
        <div className="flex-1 rounded-md bg-slate-700/60 px-2.5 py-1 text-[10px] text-slate-400 font-mono flex items-center gap-1.5">
          <Sparkles className="h-2.5 w-2.5 text-blue-400 flex-shrink-0" />
          yoursite.webcrft.com
        </div>
        <div className="rounded border border-emerald-500/30 bg-emerald-600/15 px-2 py-0.5 text-[9px] text-emerald-400 font-bold">LIVE</div>
      </div>
      <div className="bg-white">
        <div className="bg-gradient-to-r from-blue-700 to-blue-900 px-4 py-5">
          <div className="h-2.5 w-20 rounded-full bg-white/25 mb-2" />
          <div className="h-1.5 w-28 rounded-full bg-white/15 mb-3" />
          <div className="flex gap-2">
            <div className="h-6 w-16 rounded bg-white/20" />
            <div className="h-6 w-12 rounded border border-white/20" />
          </div>
        </div>
        <div className="p-3 space-y-2.5">
          <div className="grid grid-cols-3 gap-1.5">
            {['bg-blue-100', 'bg-indigo-100', 'bg-blue-50', 'bg-indigo-50', 'bg-slate-100', 'bg-blue-100'].map((c, i) => (
              <div key={i} className={`aspect-video rounded-lg ${c}`} />
            ))}
          </div>
          <div className="h-1.5 w-full rounded bg-slate-100" />
          <div className="h-1.5 w-4/5 rounded bg-slate-100" />
          <div className="h-1.5 w-3/5 rounded bg-slate-100" />
        </div>
      </div>
    </div>
  )
}

export default function HowItWorks() {
  const visuals = [<ChatVisual key="chat" />, <GeneratingVisual key="gen" />, <LiveSiteVisual key="live" />]

  return (
    <section id="how-it-works" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-16 sm:mb-20">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400 mb-4">
            How it works
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            From idea to live website
            <br />
            <span className="text-slate-500">in three steps</span>
          </h2>
          <p className="mt-4 max-w-lg mx-auto text-slate-400 text-base sm:text-lg leading-relaxed">
            No drag-and-drop. No templates. Just a conversation — and a website.
          </p>
        </div>

        {/* Steps */}
        <div className="relative">
          {/* Vertical connecting line — desktop only */}
          <div className="absolute left-1/2 top-10 hidden h-[calc(100%-5rem)] w-px -translate-x-1/2 bg-gradient-to-b from-blue-500/30 via-blue-500/10 to-transparent lg:block" />

          <div className="space-y-16 sm:space-y-24">
            {steps.map((step, i) => {
              const Icon = step.icon
              const isEven = i % 2 === 1

              return (
                <div
                  key={step.number}
                  className={`relative flex flex-col gap-10 lg:flex-row lg:items-center lg:gap-12 ${isEven ? 'lg:flex-row-reverse' : ''}`}
                >
                  {/* Content */}
                  <div className="flex-1">
                    <div className={`max-w-md ${isEven ? 'lg:ml-auto' : ''}`}>
                      <div className="flex items-center gap-3 mb-4">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600/15 border border-blue-500/20">
                          <Icon className="h-5 w-5 text-blue-400" />
                        </div>
                        <span className="text-xs font-bold tracking-[0.2em] text-blue-500 uppercase">
                          Step {step.number}
                        </span>
                      </div>
                      <h3 className="text-2xl font-bold text-white sm:text-3xl mb-3">
                        {step.title}
                      </h3>
                      <p className="text-slate-400 leading-relaxed text-base">
                        {step.description}
                      </p>
                      {step.isQuote ? (
                        <blockquote className="mt-5 rounded-xl border border-blue-500/15 bg-blue-500/5 px-4 py-3.5 text-sm text-blue-300/80 italic leading-relaxed">
                          {step.detail}
                        </blockquote>
                      ) : (
                        <div className="mt-5 flex items-center gap-3 text-sm text-slate-500">
                          <span className="h-px flex-1 bg-white/[0.05]" />
                          <span className="text-center">{step.detail}</span>
                          <span className="h-px flex-1 bg-white/[0.05]" />
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Visual */}
                  <div className="relative flex-1 flex justify-center">
                    {/* Dot on connecting line */}
                    <div
                      className="absolute hidden lg:flex items-center justify-center"
                      style={{
                        left: isEven ? 'auto' : '50%',
                        right: isEven ? '50%' : 'auto',
                        top: '50%',
                        transform: isEven ? 'translate(50%,-50%)' : 'translate(-50%,-50%)',
                      }}
                    >
                      <div className="h-4 w-4 rounded-full bg-blue-600 ring-4 ring-blue-600/20 ring-offset-2 ring-offset-slate-950 shadow-lg shadow-blue-900/50" />
                    </div>
                    {visuals[i]}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    </section>
  )
}
