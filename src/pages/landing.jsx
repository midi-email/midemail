import { Link } from 'react-router-dom'
import { useAuth } from '../context/auth-context'
import { useTheme } from '../context/theme-context'

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
      <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4" aria-hidden="true">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

const GITHUB_URL = 'https://github.com/pc/midemail'

function GitHubIcon({ className }) {
  return (
    <svg viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
      <path d="M12 2C6.477 2 2 6.477 2 12c0 4.418 2.865 8.166 6.839 9.489.5.092.682-.217.682-.482 0-.237-.009-.868-.013-1.703-2.782.604-3.369-1.342-3.369-1.342-.454-1.155-1.11-1.462-1.11-1.462-.908-.62.069-.608.069-.608 1.003.07 1.531 1.03 1.531 1.03.892 1.529 2.341 1.087 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.11-4.555-4.943 0-1.091.39-1.984 1.029-2.683-.103-.253-.446-1.27.098-2.647 0 0 .84-.269 2.75 1.025A9.578 9.578 0 0 1 12 6.836a9.59 9.59 0 0 1 2.504.337c1.909-1.294 2.747-1.025 2.747-1.025.546 1.377.203 2.394.1 2.647.64.699 1.028 1.592 1.028 2.683 0 3.842-2.339 4.687-4.566 4.935.359.309.678.919.678 1.852 0 1.336-.012 2.415-.012 2.743 0 .267.18.579.688.481C19.138 20.163 22 16.418 22 12c0-5.523-4.477-10-10-10z" />
    </svg>
  )
}

const INBOX_MESSAGES = [
  { from: 'ops@acme.co.za',      subject: 'Domain DNS validated',          time: '9:04 am',  unread: true,  dot: 'bg-blue-400' },
  { from: 'alerts@midemail.io',  subject: 'Webhook delivery confirmed',    time: '8:51 am',  unread: true,  dot: 'bg-emerald-400' },
  { from: 'finance@acme.co.za',  subject: 'Billing cycle summary — June',  time: 'Yesterday', unread: false, dot: null },
  { from: 'system@midemail.io',  subject: 'SMTP relay within limits',      time: 'Yesterday', unread: false, dot: null },
  { from: 'support@nimbus.dev',  subject: 'Re: Onboarding mailbox setup',  time: 'Mon',       unread: false, dot: null },
]

const FOLDERS = ['Inbox', 'Starred', 'Sent', 'Drafts', 'Archive', 'Trash']

function MailboxPanel() {
  return (
    <div className="relative w-full">
      <div className="absolute -inset-5 rounded-3xl bg-blue-500/15 blur-2xl" />
      <div className="relative overflow-hidden rounded-2xl border border-white/[0.12] bg-slate-900 shadow-2xl shadow-black/70">

        {/* Window chrome */}
        <div className="flex items-center gap-2 border-b border-white/10 bg-slate-800/80 px-4 py-2.5">
          <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-400/70" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
          <span className="mx-auto rounded bg-slate-700/80 px-3 py-0.5 text-[11px] text-slate-400">
            midemail.app/mail/inbox
          </span>
          <span className="ml-auto inline-flex items-center gap-1 text-[10px] text-emerald-400">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            Live
          </span>
        </div>

        {/* App shell */}
        <div className="flex" style={{ minHeight: 320 }}>

          {/* Sidebar */}
          <aside className="flex w-28 flex-col border-r border-white/[0.08] bg-slate-900/90 p-3">
            <button className="mb-3 w-full rounded-lg bg-blue-600 py-1.5 text-[10px] font-semibold text-white shadow-md shadow-blue-900/40">
              + Compose
            </button>
            <p className="mb-2 text-[9px] uppercase tracking-wider text-slate-600">Folders</p>
            {FOLDERS.map((folder) => (
              <div
                key={folder}
                className={`mb-0.5 flex items-center justify-between rounded px-2 py-1.5 text-[11px] ${
                  folder === 'Inbox'
                    ? 'bg-blue-500/20 font-semibold text-blue-200'
                    : 'text-slate-500 hover:text-slate-300'
                }`}
              >
                {folder}
                {folder === 'Inbox' && (
                  <span className="rounded-full bg-blue-500 px-1.5 py-0.5 text-[8px] font-bold text-white leading-none">2</span>
                )}
              </div>
            ))}
          </aside>

          {/* Message list */}
          <section className="flex flex-1 flex-col">
            <div className="flex items-center justify-between border-b border-white/[0.07] px-3 py-2">
              <p className="text-[11px] font-semibold text-white">Inbox</p>
              <span className="text-[10px] text-slate-500">2 unread</span>
            </div>
            <div className="flex-1 divide-y divide-white/[0.05]">
              {INBOX_MESSAGES.map((msg) => (
                <div
                  key={msg.subject}
                  className={`flex cursor-default items-start gap-2.5 px-3 py-2.5 transition-colors hover:bg-white/[0.03] ${
                    msg.unread ? 'bg-blue-500/[0.06]' : ''
                  }`}
                >
                  {/* Avatar */}
                  <div className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-slate-600 to-slate-700 text-[9px] font-bold uppercase text-slate-300">
                    {msg.from[0]}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className={`truncate text-[11px] ${msg.unread ? 'font-semibold text-white' : 'text-slate-400'}`}>
                        {msg.from}
                      </span>
                      <span className="flex-shrink-0 text-[9px] text-slate-600">{msg.time}</span>
                    </div>
                    <p className={`truncate text-[10px] ${msg.unread ? 'text-slate-200' : 'text-slate-500'}`}>
                      {msg.subject}
                    </p>
                  </div>
                  {msg.dot && <span className={`mt-1.5 h-1.5 w-1.5 flex-shrink-0 rounded-full ${msg.dot}`} />}
                </div>
              ))}
            </div>

            {/* Compose bar */}
            <div className="border-t border-white/[0.07] bg-slate-900/70 px-3 py-2">
              <div className="flex items-center gap-2 rounded-lg border border-white/[0.08] bg-slate-800 px-2.5 py-2">
                <span className="flex-1 text-[10px] text-slate-600">Search mail…</span>
                <span className="text-[10px] text-slate-700">⌘K</span>
              </div>
            </div>
          </section>
        </div>
      </div>

      <style>{`
        @keyframes pulseGlow { 0%,100%{opacity:.65} 50%{opacity:1} }
      `}</style>
    </div>
  )
}

function FeatureVisual({ type }) {
  if (type === 'client') {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-slate-900 p-3">
        <div className="mb-2 flex items-center justify-between text-[10px] text-slate-500">
          <span>Inbox</span>
          <span>4 unread</span>
        </div>
        <div className="space-y-1.5">
          {['Domain DNS validated', 'New customer reply', 'Webhook delivery warning'].map((item, idx) => (
            <div key={item} className={`rounded-md px-2.5 py-1.5 text-[11px] ${idx === 0 ? 'bg-blue-500/15 text-blue-200' : 'bg-slate-800 text-slate-300'}`}>
              {item}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (type === 'admin') {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-slate-900 p-3">
        <div className="mb-2 text-[10px] uppercase tracking-wider text-slate-500">Control center</div>
        <div className="grid grid-cols-2 gap-1.5 text-[11px]">
          {['Domains', 'Mailboxes', 'Members', 'Webhooks'].map((item) => (
            <div key={item} className="rounded-md border border-white/[0.06] bg-slate-800 px-2 py-1.5 text-slate-300">
              {item}
            </div>
          ))}
        </div>
      </div>
    )
  }

  if (type === 'api') {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-slate-900 p-3 font-mono text-[10px] leading-relaxed">
        <div className="text-slate-500">POST /v1/mailboxes</div>
        <div className="mt-1 rounded bg-slate-800 p-2 text-slate-300">{'{ "email": "ops@acme.co.za" }'}</div>
        <div className="mt-2 rounded border border-emerald-500/20 bg-emerald-500/10 px-2 py-1 text-emerald-300">
          201 Created
        </div>
      </div>
    )
  }

  if (type === 'security') {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-slate-900 p-3">
        <div className="mb-2 text-[10px] text-slate-500">Organization boundaries</div>
        <div className="space-y-1.5 text-[11px]">
          <div className="rounded-md border border-emerald-500/20 bg-emerald-500/10 px-2 py-1.5 text-emerald-300">Ownership checks passed</div>
          <div className="rounded-md border border-white/[0.06] bg-slate-800 px-2 py-1.5 text-slate-300">Transfer requested by admin role</div>
        </div>
      </div>
    )
  }

  if (type === 'docs') {
    return (
      <div className="rounded-xl border border-white/[0.08] bg-slate-900 p-3">
        <div className="mb-2 text-[10px] text-slate-500">Documentation hubs</div>
        <div className="space-y-1.5 text-[11px]">
          <div className="rounded-md bg-slate-800 px-2 py-1.5 text-slate-300">Operator docs</div>
          <div className="rounded-md bg-slate-800 px-2 py-1.5 text-slate-300">Developer API docs</div>
          <div className="rounded-md bg-blue-500/15 px-2 py-1.5 text-blue-200">Quickstart guides</div>
        </div>
      </div>
    )
  }

  return (
    <div className="rounded-xl border border-white/[0.08] bg-slate-900 p-3">
      <div className="mb-2 text-[10px] text-slate-500">Theme tokens</div>
      <div className="grid grid-cols-4 gap-1.5">
        {['bg-slate-200', 'bg-slate-700', 'bg-blue-400', 'bg-cyan-300', 'bg-violet-400', 'bg-indigo-500', 'bg-slate-500', 'bg-slate-800'].map((color) => (
          <div key={color} className={`h-7 rounded ${color}`} />
        ))}
      </div>
    </div>
  )
}

export function LandingPage() {
  const { isAuthenticated } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const mailHref = isAuthenticated ? '/mail' : '/sign-in'
  const adminHref = isAuthenticated ? '/admin' : '/sign-in'
  const featureCards = [
    {
      title: 'Unified Mail Client',
      body: 'A clean inbox built for high-volume support and operations: threads, filters, fast search, folders, and dependable compose flows.',
      tag: 'Client',
      visual: 'client',
    },
    {
      title: 'Admin Control Center',
      body: 'Run domains, mailboxes, teams, policies, keys, and webhooks from one place without jumping between disconnected tools.',
      tag: 'Admin',
      visual: 'admin',
    },
    {
      title: 'API-First Foundation',
      body: 'Automate provisioning and delivery workflows with secure endpoints, scoped keys, and predictable integration behavior.',
      tag: 'Developers',
      visual: 'api',
    },
    {
      title: 'Security + Ownership Boundaries',
      body: 'Organization-level ownership checks and role-based access keep mailbox operations isolated, auditable, and safe by default.',
      tag: 'Security',
      visual: 'security',
    },
    {
      title: 'Operator + Developer Docs',
      body: 'Separate docs flows reduce onboarding friction so operators can move quickly while developers still get complete API detail.',
      tag: 'Docs',
      visual: 'docs',
    },
    {
      title: 'Reliable Daily Operations',
      body: 'From onboarding to incident response, the platform is built for consistent daily execution with fewer manual steps.',
      tag: 'Operations',
      visual: 'design',
    },
  ]

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#060b17] text-slate-100">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-24 left-1/2 h-[38rem] w-[38rem] -translate-x-1/2 rounded-full bg-blue-600/30 blur-3xl" />
        <div className="absolute bottom-[-6rem] left-[-6rem] h-96 w-96 rounded-full bg-violet-600/20 blur-3xl" />
        <div className="absolute right-[-6rem] top-[16rem] h-96 w-96 rounded-full bg-cyan-500/20 blur-3xl" />
        <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.03)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.03)_1px,transparent_1px)] bg-[size:64px_64px]" />
      </div>

      <header className="relative z-10 border-b border-white/10 bg-[#060b17]/80 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link to="/" className="inline-flex items-center gap-2.5 no-underline">
            <img src="/logo.svg" alt="Middl Mail" className="h-7 w-7" />
            <span className="text-sm font-bold tracking-wide text-white">Middl Mail</span>
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-slate-300 md:flex">
            <a href="#features" className="transition hover:text-white">Features</a>
            <Link to="/docs" className="transition hover:text-white">Docs</Link>
            <Link to="/api-docs" className="transition hover:text-white">API Docs</Link>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-white">
              <GitHubIcon className="h-4 w-4" />
              GitHub
            </a>
          </nav>
          <div className="inline-flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              className="rounded-lg border border-white/15 bg-white/5 p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
            </button>
            <Link to={mailHref} className="rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-xs font-semibold text-slate-100 transition hover:bg-white/10">
              Mail Client
            </Link>
            <Link to={adminHref} className="rounded-lg bg-blue-500 px-3 py-2 text-xs font-semibold text-white shadow-xl shadow-blue-900/40 transition hover:bg-blue-400">
              Admin Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="relative z-10">
        <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-16 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8 lg:pt-28">
          <div>
            <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300 transition hover:border-white/30 hover:text-white">
              <GitHubIcon className="h-3.5 w-3.5" />
              Open source · star us on GitHub
            </a>

            <h1 className="mt-5 text-5xl font-black leading-[1.05] tracking-tight text-white sm:text-6xl">
              Inbox. Admin.
              <br />
              <span className="bg-gradient-to-r from-cyan-300 via-blue-300 to-indigo-400 bg-clip-text text-transparent">
                One platform.
              </span>
            </h1>

            <p className="mt-5 text-lg leading-relaxed text-slate-400">
              Webmail, domain management, mailbox provisioning, and delivery controls — all in one place.
            </p>

            <div className="mt-8 flex gap-3">
              <Link to={mailHref} className="inline-flex items-center justify-center rounded-xl bg-blue-500 px-6 py-3 text-sm font-bold text-white shadow-xl shadow-blue-900/50 transition hover:bg-blue-400 active:scale-95">
                Open Mail Client
              </Link>
              <Link to={adminHref} className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10 active:scale-95">
                Admin Portal
              </Link>
            </div>

            <div className="mt-10 flex items-center gap-6 border-t border-white/[0.08] pt-8">
              {[
                { value: '99.9%', label: 'Uptime' },
                { value: '<10 min', label: 'Domain setup' },
                { value: 'API-first', label: 'Automation' },
              ].map(({ value, label }) => (
                <div key={label}>
                  <p className="text-xl font-bold text-white">{value}</p>
                  <p className="text-xs text-slate-500">{label}</p>
                </div>
              ))}
            </div>
          </div>

          <MailboxPanel />
        </section>

        <section id="features" className="mx-auto max-w-6xl px-4 pb-14 sm:px-6 lg:px-8">
          <div className="mb-8 text-center">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-300">Platform capabilities</p>
            <h2 className="mt-3 text-3xl font-bold text-white sm:text-4xl">Everything you need to run mail at scale</h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featureCards.map((feature) => (
              <article key={feature.title} className="group rounded-2xl border border-white/10 bg-white/[0.03] p-5 transition hover:border-cyan-300/40 hover:bg-cyan-500/[0.07]">
                <span className="mb-4 inline-block rounded-full border border-white/20 bg-white/5 px-2.5 py-1 text-[11px] font-medium text-slate-300">{feature.tag}</span>
                <h3 className="text-base font-semibold text-white">{feature.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-300">{feature.body}</p>
                <div className="mt-4">
                  <FeatureVisual type={feature.visual} />
                </div>
                <div className="mt-4 h-1 w-12 rounded-full bg-gradient-to-r from-cyan-300/80 to-blue-400/80 opacity-60 transition group-hover:w-20 group-hover:opacity-100" />
              </article>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl border border-white/[0.08] bg-slate-900">
            {/* Background glow */}
            <div className="pointer-events-none absolute inset-0">
              <div className="absolute -left-20 -top-20 h-72 w-72 rounded-full bg-blue-600/20 blur-3xl" />
              <div className="absolute -bottom-20 -right-20 h-72 w-72 rounded-full bg-indigo-600/20 blur-3xl" />
            </div>

            <div className="relative grid gap-0 md:grid-cols-2">
              {/* Left — headline + CTAs */}
              <div className="flex flex-col justify-center p-8 sm:p-12">
                <span className="inline-flex w-fit items-center gap-1.5 rounded-full border border-blue-400/30 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-blue-400" />
                  Get started today
                </span>
                <h2 className="mt-5 text-3xl font-black leading-tight text-white sm:text-4xl">
                  Your mail stack,<br />
                  <span className="bg-gradient-to-r from-cyan-300 to-blue-400 bg-clip-text text-transparent">finally under control.</span>
                </h2>
                <p className="mt-4 text-sm leading-relaxed text-slate-400">
                  Stop context-switching between tools. Middl Mail puts your inbox, domain controls, and delivery policy in one place — ready on day one.
                </p>
                <div className="mt-7 flex flex-col gap-3 sm:flex-row">
                  <Link to={mailHref} className="inline-flex items-center justify-center rounded-xl bg-blue-500 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-blue-900/40 transition hover:bg-blue-400 active:scale-95">
                    Open Mail Client
                  </Link>
                  <Link to={adminHref} className="inline-flex items-center justify-center rounded-xl border border-white/15 bg-white/5 px-6 py-3 text-sm font-semibold text-slate-200 transition hover:bg-white/10 active:scale-95">
                    Go to Admin Portal
                  </Link>
                </div>
              </div>

              {/* Right — feature checklist */}
              <div className="flex flex-col justify-center gap-4 border-t border-white/[0.07] p-8 sm:p-12 md:border-l md:border-t-0">
                {[
                  ['Webmail client built for daily ops', 'Threads, folders, search, and compose — no setup required.'],
                  ['Domain + mailbox provisioning', 'Onboard a domain and create mailboxes in under 10 minutes.'],
                  ['API keys, webhooks, delivery controls', 'Automate your mail workflows with a clean REST API.'],
                  ['Operator and developer docs', 'Separate doc hubs so everyone finds what they need fast.'],
                ].map(([title, desc]) => (
                  <div key={title} className="flex items-start gap-3">
                    <span className="mt-0.5 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-blue-500/20 text-[10px] text-blue-300">✓</span>
                    <div>
                      <p className="text-sm font-semibold text-white">{title}</p>
                      <p className="text-xs text-slate-500">{desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

      </main>

      <footer className="relative z-10 border-t border-white/10 bg-slate-950/60">
        <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="grid gap-8 border-b border-white/10 pb-10 md:grid-cols-4">
            {/* Brand */}
            <div className="md:col-span-2">
              <Link to="/" className="inline-flex items-center gap-2.5">
                <img src="/logo.svg" alt="Middl Mail" className="h-7 w-7" />
                <span className="text-sm font-bold tracking-wide text-white">Middl Mail</span>
              </Link>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-slate-400">
                Open-source mail operations platform for teams that need reliable inbox workflows, strong governance controls, and API-driven automation.
              </p>
              <div className="mt-4 inline-flex items-center gap-1.5 text-xs text-slate-600">
                <span aria-label="South Africa">🇿🇦</span>
                Made in South Africa by{' '}
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="text-slate-500 transition hover:text-slate-300">
                  Webcrft Labs (Pty) Ltd
                </a>
              </div>
            </div>

            {/* Product */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Product</p>
              <div className="mt-4 flex flex-col gap-2 text-sm text-slate-400">
                <Link to={mailHref} className="transition hover:text-white">Mail Client</Link>
                <Link to={adminHref} className="transition hover:text-white">Admin Portal</Link>
                <a href="#features" className="transition hover:text-white">Features</a>
                <Link to={adminHref} className="transition hover:text-white">Get started</Link>
              </div>
            </div>

            {/* Resources & Legal */}
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Resources</p>
              <div className="mt-4 flex flex-col gap-2 text-sm text-slate-400">
                <Link to="/docs" className="transition hover:text-white">Docs</Link>
                <Link to="/api-docs" className="transition hover:text-white">API Docs</Link>
                <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-white">
                  <GitHubIcon className="h-3.5 w-3.5" />
                  GitHub
                </a>
              </div>
              <p className="mt-5 text-xs font-semibold uppercase tracking-[0.18em] text-slate-500">Legal</p>
              <div className="mt-3 flex flex-col gap-2 text-sm text-slate-400">
                <Link to="/docs/terms" className="transition hover:text-white">Terms of Service</Link>
                <Link to="/docs/privacy" className="transition hover:text-white">Privacy Policy & POPIA</Link>
              </div>
            </div>
          </div>

          <div className="flex flex-col gap-2 pt-6 text-xs text-slate-600 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Webcrft Labs (Pty) Ltd · All rights reserved.</p>
            <p className="flex items-center gap-1.5">
              <span aria-label="South Africa">🇿🇦</span>
              Proudly South African · POPIA compliant
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
