import { Link } from 'react-router-dom'
import { Sparkles, ArrowRight, MessageSquare, LayoutDashboard } from 'lucide-react'
import { useAuth } from '../../context/auth-context'

export default function CTASection() {
  const { user, loading } = useAuth()
  const loggedIn = !loading && !!user

  return (
    <section className="relative py-16 sm:py-20">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl border border-blue-500/20 bg-gradient-to-br from-blue-600/10 via-blue-950/5 to-indigo-600/10 px-6 py-16 text-center shadow-2xl shadow-blue-900/10 sm:px-12 sm:py-20">

          {/* Background glow */}
          <div className="pointer-events-none absolute inset-0">
            <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-blue-500/40 to-transparent" />
            <div className="absolute inset-x-0 bottom-0 h-px bg-gradient-to-r from-transparent via-blue-500/20 to-transparent" />
            <div className="absolute left-1/2 top-1/2 h-[500px] w-[700px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600/6 blur-3xl" />
          </div>

          <div className="relative">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-blue-500/25 bg-blue-500/10 px-4 py-1.5">
              <MessageSquare className="h-3.5 w-3.5 text-blue-400" />
              <span className="text-xs font-medium text-blue-300">Chat to build</span>
            </div>

            <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
              A complete website
              <br />
              <span className="bg-gradient-to-r from-blue-400 via-blue-300 to-indigo-400 bg-clip-text text-transparent">
                for less than a coffee
              </span>
            </h2>

            <p className="mx-auto mt-5 max-w-xl text-base text-slate-400 sm:text-lg leading-relaxed">
              Pages, forms, media, analytics, and code editing — all managed through chat, starting at just R19/mo. No hidden fees. No complexity.
            </p>

            <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center sm:gap-4">
              {loggedIn ? (
                <Link
                  to="/admin"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-900/40 transition hover:bg-blue-500 active:scale-95 sm:w-auto"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/sign-up"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-8 py-3.5 text-sm font-bold text-white shadow-xl shadow-blue-900/40 transition hover:bg-blue-500 active:scale-95 sm:w-auto"
                  >
                    <Sparkles className="h-4 w-4" />
                    Start chatting free
                  </Link>
                  <Link
                    to="/sign-in"
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/5 px-8 py-3.5 text-sm font-semibold text-slate-300 transition hover:bg-white/10 hover:text-white active:scale-95 sm:w-auto"
                  >
                    Sign in
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </>
              )}
            </div>

            {!loggedIn && (
              <p className="mt-5 text-xs text-slate-600">
                Free plan available · No credit card required · Upgrade any time
              </p>
            )}
          </div>
        </div>
      </div>
    </section>
  )
}
