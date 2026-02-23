import { MessageSquare, Image, Globe, BarChart3, Users, Layers, Send, Zap, FileText, Code, Mail, Paperclip } from 'lucide-react'

/* ── Feature visuals ── */

function ChatBuilderVisual() {
  return (
    <div className="rounded-xl bg-slate-900 border border-white/[0.07] overflow-hidden shadow-inner">
      <div className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-800/60 border-b border-white/[0.06]">
        <div className="h-5 w-5 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-none flex items-center justify-center">
          <span className="text-[7px] font-black text-white">AI</span>
        </div>
        <span className="text-[11px] text-slate-300 font-medium">AI Assistant</span>
        <div className="ml-auto flex items-center gap-1">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[9px] text-slate-500">online</span>
        </div>
      </div>
      <div className="p-3 space-y-2.5">
        <div className="flex justify-end">
          <div className="rounded-2xl rounded-tr-sm bg-blue-600 px-3 py-2 text-[11px] text-white max-w-[88%] leading-relaxed">
            Build a landing page for my bakery
          </div>
        </div>
        <div className="flex justify-start">
          <span className="inline-flex items-center gap-1 rounded-full border border-blue-500/20 bg-blue-500/8 px-2 py-0.5 text-[9px] text-blue-400 font-mono">
            <Zap className="h-2 w-2" />create_site()
          </span>
        </div>
        <div className="flex gap-2 items-start">
          <div className="h-5 w-5 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex-none flex items-center justify-center mt-0.5">
            <span className="text-[7px] font-black text-white">AI</span>
          </div>
          <div className="rounded-2xl rounded-tl-sm bg-slate-800 border border-white/[0.06] px-3 py-2 text-[11px] text-slate-200 max-w-[88%] leading-relaxed">
            Done! Built your bakery site — hero, menu &amp; contact. ✨
          </div>
        </div>
      </div>
      <div className="px-3 pb-3">
        <div className="flex items-center gap-1.5 rounded-lg bg-slate-800 border border-white/[0.06] pl-3 pr-1.5 py-2">
          <span className="text-[10px] text-slate-600 flex-1">Keep editing through chat…</span>
          <div className="h-5 w-5 rounded-md bg-blue-600 flex items-center justify-center flex-shrink-0">
            <Send className="h-2.5 w-2.5 text-white" />
          </div>
        </div>
      </div>
    </div>
  )
}


function MediaVisual() {
  return (
    <div className="rounded-xl bg-slate-900 border border-white/[0.07] p-3">
      <div className="grid grid-cols-4 gap-1.5">
        {[
          'from-blue-700 to-indigo-800',
          'from-slate-600 to-blue-700',
          'from-blue-600 to-blue-800',
          'from-indigo-600 to-blue-700',
          'from-blue-500 to-indigo-600',
          'from-slate-700 to-blue-900',
          'from-blue-800 to-slate-700',
          'from-indigo-700 to-blue-800',
        ].map((g, i) => (
          <div
            key={i}
            className={`aspect-square rounded-md bg-gradient-to-br ${g} ${i === 2 ? 'ring-2 ring-blue-400 ring-offset-1 ring-offset-slate-900' : ''}`}
          />
        ))}
      </div>
      <div className="mt-2.5 flex items-center justify-between rounded-lg border border-blue-500/20 bg-blue-500/5 px-2.5 py-1.5">
        <div className="flex items-center gap-1.5">
          <Image className="h-2.5 w-2.5 text-blue-400" />
          <span className="text-[10px] text-blue-300">8 files · 24 MB</span>
        </div>
        <span className="text-[9px] text-slate-600">CDN hosted</span>
      </div>
    </div>
  )
}

function DomainsVisual() {
  return (
    <div className="rounded-xl bg-slate-900 border border-white/[0.07] overflow-hidden">
      <div className="p-3 space-y-2">
        <div className="flex items-center gap-1.5 rounded-lg bg-slate-800 border border-white/[0.05] px-2.5 py-2">
          <span className="text-[10px] text-slate-500">🔍</span>
          <span className="text-[10px] text-slate-400 font-mono flex-1">yourbrand.com</span>
          <span className="text-[9px] font-medium px-1.5 py-0.5 rounded-full border text-emerald-400 bg-emerald-500/10 border-emerald-500/20">Available</span>
        </div>
        {[
          { domain: 'yourbrand.com', status: 'Active', color: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20' },
          { domain: 'yourbrand.webcrft.com', status: 'Default', color: 'text-slate-500 bg-white/5 border-white/[0.06]' },
        ].map(({ domain, status, color }) => (
          <div key={domain} className="flex items-center justify-between gap-2 rounded-lg bg-slate-800 border border-white/[0.05] px-2.5 py-2">
            <div className="flex items-center gap-1.5 min-w-0">
              <Globe className="h-2.5 w-2.5 text-slate-500 flex-shrink-0" />
              <span className="text-[10px] text-slate-300 font-mono truncate">{domain}</span>
            </div>
            <span className={`text-[9px] font-medium px-1.5 py-0.5 rounded-full border flex-shrink-0 ${color}`}>
              {status}
            </span>
          </div>
        ))}
        <div className="rounded-lg border border-dashed border-blue-500/20 bg-blue-500/5 px-2.5 py-2 text-[10px] text-blue-400 text-center">
          + Buy or connect a domain
        </div>
      </div>
    </div>
  )
}

function AnalyticsVisual() {
  const bars = [30, 55, 40, 70, 60, 85, 50]
  return (
    <div className="rounded-xl bg-slate-900 border border-white/[0.07] p-3">
      <div className="flex items-end gap-1 h-14 mb-2">
        {bars.map((h, i) => (
          <div
            key={i}
            className={`flex-1 rounded-t-sm ${i === 5 ? 'bg-gradient-to-t from-blue-600 to-blue-400' : 'bg-gradient-to-t from-blue-900/60 to-blue-700/40'}`}
            style={{ height: `${h}%` }}
          />
        ))}
      </div>
      <div className="flex justify-between text-[9px] text-slate-600 mb-2.5">
        {['M','T','W','T','F','S','S'].map((d, i) => <span key={i}>{d}</span>)}
      </div>
      <div className="grid grid-cols-2 gap-1.5">
        {[{ v: '1,247', l: 'Visitors' }, { v: '3,891', l: 'Page views' }].map(({ v, l }) => (
          <div key={l} className="rounded-lg bg-slate-800 border border-white/[0.05] px-2.5 py-1.5">
            <div className="text-xs font-bold text-white">{v}</div>
            <div className="text-[9px] text-slate-500">{l}</div>
          </div>
        ))}
      </div>
    </div>
  )
}

function FormsVisual() {
  return (
    <div className="rounded-xl bg-slate-900 border border-white/[0.07] overflow-hidden">
      <div className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-800/60 border-b border-white/[0.06]">
        <FileText className="h-3.5 w-3.5 text-blue-400" />
        <span className="text-[11px] text-slate-300 font-medium">Contact Form</span>
        <span className="ml-auto text-[9px] text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 rounded-full px-1.5 py-0.5">12 submissions</span>
      </div>
      <div className="p-3 space-y-2">
        <div className="rounded-lg bg-slate-800 border border-white/[0.05] px-2.5 py-2 flex items-center gap-2">
          <span className="text-[10px] text-slate-500 w-10 flex-shrink-0">Name</span>
          <div className="h-1.5 flex-1 rounded bg-slate-700/60" />
        </div>
        <div className="rounded-lg bg-slate-800 border border-white/[0.05] px-2.5 py-2 flex items-center gap-2">
          <Mail className="h-2.5 w-2.5 text-blue-400 flex-shrink-0" />
          <span className="text-[10px] text-slate-500 w-10 flex-shrink-0">Email</span>
          <div className="h-1.5 flex-1 rounded bg-slate-700/60" />
        </div>
        <div className="rounded-lg bg-slate-800 border border-white/[0.05] px-2.5 py-2 flex items-center gap-2">
          <Paperclip className="h-2.5 w-2.5 text-indigo-400 flex-shrink-0" />
          <span className="text-[10px] text-slate-500 flex-shrink-0">Attach files</span>
          <span className="ml-auto text-[9px] text-slate-600">PDF, JPG, PNG</span>
        </div>
        <div className="rounded-lg bg-blue-600/10 border border-blue-500/20 px-2.5 py-1.5 flex items-center gap-1.5">
          <Send className="h-2.5 w-2.5 text-blue-400" />
          <span className="text-[10px] text-blue-300">Submissions sent to your email</span>
        </div>
      </div>
    </div>
  )
}

function CodeEditorVisual() {
  return (
    <div className="rounded-xl bg-slate-900 border border-white/[0.07] overflow-hidden">
      <div className="flex items-center gap-2 px-3.5 py-2.5 bg-slate-800/60 border-b border-white/[0.06]">
        <Code className="h-3.5 w-3.5 text-emerald-400" />
        <span className="text-[11px] text-slate-300 font-medium font-mono">index.html</span>
        <span className="ml-auto text-[9px] text-slate-600">Raw Editor</span>
      </div>
      <div className="p-3 font-mono text-[10px] leading-relaxed space-y-0.5">
        <div className="flex">
          <span className="w-5 text-right text-slate-700 mr-2.5 select-none">1</span>
          <span><span className="text-blue-400">&lt;section</span> <span className="text-indigo-300">class</span>=<span className="text-emerald-300">"hero"</span><span className="text-blue-400">&gt;</span></span>
        </div>
        <div className="flex">
          <span className="w-5 text-right text-slate-700 mr-2.5 select-none">2</span>
          <span className="pl-3"><span className="text-blue-400">&lt;h1&gt;</span><span className="text-slate-200">Welcome</span><span className="text-blue-400">&lt;/h1&gt;</span></span>
        </div>
        <div className="flex bg-emerald-500/8 rounded">
          <span className="w-5 text-right text-emerald-500 mr-2.5 select-none">3</span>
          <span className="pl-3"><span className="text-blue-400">&lt;p&gt;</span><span className="text-emerald-300">Your new copy…</span><span className="text-blue-400">&lt;/p&gt;</span></span>
        </div>
        <div className="flex">
          <span className="w-5 text-right text-slate-700 mr-2.5 select-none">4</span>
          <span><span className="text-blue-400">&lt;/section&gt;</span></span>
        </div>
      </div>
    </div>
  )
}

function TeamVisual() {
  const members = [
    { name: 'Alex M.', role: 'Owner', color: 'from-blue-500 to-indigo-600' },
    { name: 'Sam K.', role: 'Editor', color: 'from-indigo-500 to-blue-600' },
    { name: 'Jo R.', role: 'Viewer', color: 'from-blue-600 to-blue-800' },
  ]
  return (
    <div className="rounded-xl bg-slate-900 border border-white/[0.07] p-3 space-y-2">
      {members.map(({ name, role, color }) => (
        <div key={name} className="flex items-center gap-2.5 rounded-lg bg-slate-800/60 px-2.5 py-2">
          <div className={`h-6 w-6 rounded-full bg-gradient-to-br ${color} flex-shrink-0 flex items-center justify-center text-[9px] font-bold text-white shadow-sm`}>
            {name[0]}
          </div>
          <span className="text-[11px] text-slate-300 flex-1">{name}</span>
          <span className="text-[9px] text-slate-500 rounded-full border border-white/10 px-2 py-0.5">{role}</span>
        </div>
      ))}
      <button className="w-full rounded-lg border border-dashed border-blue-500/25 bg-blue-500/5 py-2 text-[10px] text-blue-400 transition hover:bg-blue-500/10">
        + Invite member
      </button>
    </div>
  )
}

const features = [
  {
    icon: MessageSquare,
    title: 'Chat-Powered Site Management',
    description: 'Build and manage your entire website from one central chat. Add pages, edit sections, update content — just type what you need. The AI handles layouts, copy, and responsive design in seconds.',
    badge: 'Core',
    span: 'lg:col-span-2',
    visual: <ChatBuilderVisual />,
  },
  {
    icon: FileText,
    title: 'Smart Forms',
    description: 'Add contact forms, lead capture, surveys, and applications with email notifications built in. Support for file uploads lets you handle complex scenarios like job applications, support tickets, and document collection.',
    badge: 'Forms',
    span: 'lg:col-span-2',
    visual: <FormsVisual />,
  },
  {
    icon: Image,
    title: 'Media Library',
    description: 'Upload, organise, and edit your images and files. The AI places media exactly where it belongs — drag-and-drop uploads with automatic optimisation for fast page loads.',
    badge: 'Media',
    visual: <MediaVisual />,
  },
  {
    icon: Code,
    title: 'Raw Code Editor',
    description: 'Full HTML access for developers who want precise control. Switch to the code editor to fine-tune markup, add custom scripts, or integrate third-party widgets — no restrictions.',
    badge: 'Developer',
    visual: <CodeEditorVisual />,
  },
  {
    icon: Globe,
    title: 'Buy & Connect Domains',
    description: 'Search and buy a domain directly from your dashboard, or connect one you already own. SSL certificates and global CDN hosting included at no extra cost.',
    badge: 'Domains',
    visual: <DomainsVisual />,
  },
  {
    icon: BarChart3,
    title: 'Site Analytics',
    description: 'Visitor counts, page views, device data, and top pages — all without cookies or tracking scripts. Privacy-friendly insights out of the box.',
    badge: 'Insights',
    visual: <AnalyticsVisual />,
  },
  {
    icon: Users,
    title: 'Team Workspace',
    description: 'Invite collaborators, assign roles, and manage multiple sites under one organisation.',
    badge: 'Teams',
    visual: <TeamVisual />,
  },
]

export default function Features() {
  return (
    <section id="features" className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="text-center mb-14 sm:mb-20">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400 mb-4">
            <Layers className="h-3 w-3" />
            Features
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            Everything you need to
            <br />
            <span className="text-slate-500">build, manage &amp; grow</span>
          </h2>
          <p className="mt-4 max-w-xl mx-auto text-slate-400 text-base sm:text-lg leading-relaxed">
            Forms, media, pages, analytics, code editing — a complete low-cost AI website builder from first draft to live site.
          </p>
        </div>

        {/* Feature grid */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {features.map(({ icon: Icon, title, description, badge, span, visual }) => (
            <div
              key={title}
              className={`group relative flex flex-col rounded-2xl border border-white/[0.07] bg-white/[0.02] p-5 sm:p-6 transition hover:border-blue-500/25 hover:bg-blue-500/[0.025] ${span ?? ''}`}
            >
              {/* Badge */}
              <span className="mb-4 inline-flex w-fit items-center gap-1.5 rounded-full border border-white/10 bg-white/5 px-2.5 py-0.5 text-[10px] font-medium text-slate-400">
                <Icon className="h-2.5 w-2.5" />
                {badge}
              </span>

              <div className={span ? 'lg:flex lg:gap-8 lg:items-start' : ''}>
                <div className={span ? 'lg:flex-1' : ''}>
                  <h3 className="text-base font-bold text-white mb-2">{title}</h3>
                  <p className="text-sm text-slate-500 leading-relaxed mb-5">{description}</p>
                </div>
                <div className={span ? 'lg:flex-1' : ''}>
                  {visual}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
