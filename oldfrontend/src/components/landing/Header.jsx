import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Menu, X, Sparkles, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../../context/auth-context'

function Logo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="28" height="28" className="text-blue-500 shrink-0" aria-hidden="true">
      <path d="M100 20 L170 60 L170 140 L100 180 L30 140 L30 60 Z" fill="currentColor" />
      <path d="M100 40 L100 160 M45 70 L155 130 M155 70 L45 130" fill="none" stroke="white" strokeWidth="12" strokeLinecap="round" />
      <circle cx="100" cy="100" r="20" fill="white" />
    </svg>
  )
}

const navLinks = [
  { label: 'Features', href: '#features' },
  { label: 'How it works', href: '#how-it-works' },
  { label: 'Pricing', href: '#pricing' },
  { label: 'Docs', href: '/docs', internal: true },
]

export default function Header() {
  const [open, setOpen] = useState(false)
  const { user, loading } = useAuth()
  const loggedIn = !loading && !!user

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-white/[0.07] bg-slate-950/85 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">

        {/* Logo */}
        <Link to="/" className="flex items-center gap-2 shrink-0" onClick={() => setOpen(false)}>
          <Logo />
          <span className="text-sm font-bold tracking-tight text-white sm:text-base">WebCrft</span>
        </Link>

        {/* Desktop nav */}
        <nav className="hidden lg:flex items-center gap-6 xl:gap-7">
          {navLinks.map(({ label, href, internal }) =>
            internal ? (
              <Link key={href} to={href} className="text-sm font-medium text-slate-400 transition hover:text-white whitespace-nowrap">
                {label}
              </Link>
            ) : (
              <a key={href} href={href} className="text-sm font-medium text-slate-400 transition hover:text-white whitespace-nowrap">
                {label}
              </a>
            )
          )}
        </nav>

        {/* Desktop auth */}
        <div className="hidden lg:flex items-center gap-3 shrink-0">
          {loggedIn ? (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:bg-blue-500 active:scale-95"
            >
              <LayoutDashboard className="h-3.5 w-3.5" />
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link to="/sign-in" className="text-sm font-medium text-slate-400 transition hover:text-white">
                Sign in
              </Link>
              <Link
                to="/sign-up"
                className="inline-flex items-center gap-1.5 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:bg-blue-500 active:scale-95"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Get started free
              </Link>
            </>
          )}
        </div>

        {/* Mobile right side */}
        <div className="flex items-center gap-2 lg:hidden">
          {loggedIn ? (
            <Link
              to="/admin"
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow shadow-blue-900/40 transition hover:bg-blue-500 active:scale-95"
            >
              <LayoutDashboard className="h-3 w-3" />
              Dashboard
            </Link>
          ) : (
            <Link
              to="/sign-up"
              className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-3 py-1.5 text-xs font-semibold text-white shadow shadow-blue-900/40 transition hover:bg-blue-500 active:scale-95"
            >
              <Sparkles className="h-3 w-3" />
              <span className="hidden xs:inline">Get started</span>
              <span className="xs:hidden">Start</span>
            </Link>
          )}
          <button
            onClick={() => setOpen(!open)}
            className="rounded-lg p-2 text-slate-400 transition hover:bg-white/5 hover:text-white"
            aria-label="Toggle menu"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile dropdown */}
      {open && (
        <div className="border-t border-white/[0.07] bg-slate-950/98 backdrop-blur-xl lg:hidden">
          <nav className="px-4 pt-3 pb-2 flex flex-col gap-0.5">
            {navLinks.map(({ label, href, internal }) =>
              internal ? (
                <Link
                  key={href}
                  to={href}
                  onClick={() => setOpen(false)}
                  className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                >
                  {label}
                </Link>
              ) : (
                <a
                  key={href}
                  href={href}
                  onClick={() => setOpen(false)}
                  className="flex items-center rounded-lg px-3 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/5 hover:text-white"
                >
                  {label}
                </a>
              )
            )}
          </nav>

          <div className="px-4 pb-4 pt-2 border-t border-white/[0.06] flex flex-col gap-2.5">
            {loggedIn ? (
              <Link
                to="/admin"
                onClick={() => setOpen(false)}
                className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 active:scale-95"
              >
                <LayoutDashboard className="h-4 w-4" />
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/sign-in"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center rounded-xl border border-white/10 bg-white/5 py-2.5 text-sm font-medium text-slate-300 transition hover:bg-white/10 hover:text-white"
                >
                  Sign in
                </Link>
                <Link
                  to="/sign-up"
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-center gap-1.5 rounded-xl bg-blue-600 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-500 active:scale-95"
                >
                  <Sparkles className="h-4 w-4" />
                  Get started free
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
