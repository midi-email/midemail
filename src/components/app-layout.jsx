import { NavLink, useNavigate } from 'react-router-dom'
import { useTheme } from '../context/theme-context'
import { useAuth } from '../context/auth-context'

function Brand() {
  return (
    <NavLink to="/" className="flex items-center gap-2.5 no-underline">
      <img src="/logo.svg" alt="Middl Mail" className="h-7 w-7" />
      <span className="text-sm font-bold tracking-wide text-white">Middl Mail</span>
    </NavLink>
  )
}

function SunIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <circle cx="12" cy="12" r="5" /><line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
      <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
      <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
      <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
    </svg>
  )
}

function MoonIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
      <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
  )
}

export function AppHeader() {
  const { theme, toggleTheme } = useTheme()
  const { isAuthenticated, signOut } = useAuth()
  const navigate = useNavigate()

  function handleSignOut() {
    signOut()
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-white/10 bg-[#060b17]/90 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <Brand />

        <nav className="hidden items-center gap-6 text-sm text-slate-400 md:flex">
          <NavLink to="/docs" className={({ isActive }) => isActive ? 'text-white' : 'transition hover:text-white'}>
            Docs
          </NavLink>
          <NavLink to="/api-docs" className={({ isActive }) => isActive ? 'text-white' : 'transition hover:text-white'}>
            API Docs
          </NavLink>
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleTheme}
            className="rounded-lg border border-white/10 bg-white/5 p-2 text-slate-400 transition hover:bg-white/10 hover:text-white"
            aria-label="Toggle theme"
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>

          {isAuthenticated ? (
            <button
              type="button"
              onClick={handleSignOut}
              className="rounded-lg border border-white/20 bg-white/5 px-3 py-1.5 text-xs font-semibold text-slate-200 transition hover:bg-white/10"
            >
              Sign out
            </button>
          ) : (
            <NavLink
              to="/sign-in"
              className="rounded-lg bg-blue-500 px-3 py-1.5 text-xs font-semibold text-white shadow shadow-blue-900/40 transition hover:bg-blue-400"
            >
              Sign in
            </NavLink>
          )}
        </div>
      </div>
    </header>
  )
}

export function AppShell({ area, children }) {
  const links = area === 'admin'
    ? [
      { to: '/admin', label: 'Overview', end: true },
      { to: '/admin/domains', label: 'Domains' },
      { to: '/admin/mailboxes', label: 'Mailboxes' },
      { to: '/admin/members', label: 'Members' },
      { to: '/admin/api-keys', label: 'API Keys' },
      { to: '/admin/webhooks', label: 'Webhooks' },
    ]
    : [
      { to: '/mail', label: 'Inbox', end: true },
      { to: '/mail/sent', label: 'Sent' },
      { to: '/mail/drafts', label: 'Drafts' },
      { to: '/mail/compose', label: 'Compose' },
    ]

  return (
    <section className="flex min-h-[calc(100vh-3.5rem)]">
      <aside className="w-48 flex-shrink-0 border-r border-white/10 bg-slate-900/50 p-4">
        <p className="mb-3 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
          {area === 'admin' ? 'Admin Portal' : 'Mail Client'}
        </p>
        <nav className="flex flex-col gap-0.5">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `rounded-md px-3 py-2 text-sm transition ${isActive ? 'bg-blue-500/20 font-semibold text-blue-200' : 'text-slate-400 hover:bg-white/5 hover:text-white'}`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <div className="flex-1 overflow-auto">{children}</div>
    </section>
  )
}
