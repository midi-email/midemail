import { Link } from 'react-router-dom'

function Logo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="40" height="40" className="text-blue-600">
      <path d="M100 20 L170 60 L170 140 L100 180 L30 140 L30 60 Z" fill="currentColor" />
      <path d="M100 40 L100 160 M45 70 L155 130 M155 70 L45 130" fill="none" stroke="white" strokeWidth="12" strokeLinecap="round" />
      <circle cx="100" cy="100" r="20" fill="white" />
    </svg>
  )
}

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="relative flex min-h-screen items-center justify-center bg-slate-950 px-4 py-12 font-sans antialiased">
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -left-40 h-[500px] w-[500px] rounded-full bg-gradient-to-br from-blue-500/20 via-cyan-400/10 to-transparent blur-3xl animate-pulse" />
        <div className="absolute -bottom-40 -right-40 h-[500px] w-[500px] rounded-full bg-gradient-to-tl from-indigo-500/20 via-purple-400/10 to-transparent blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }} />
      </div>

      <div className="relative z-10 w-full max-w-md">
        <div className="mb-8 text-center">
          <Link to="/" className="inline-flex items-center gap-2">
            <Logo />
            <span className="text-2xl font-bold text-white">WebCrft</span>
          </Link>
          {title && <h1 className="mt-6 text-2xl font-bold text-white">{title}</h1>}
          {subtitle && <p className="mt-2 text-sm text-slate-400">{subtitle}</p>}
        </div>

        <div className="rounded-2xl border border-white/10 bg-white/5 p-6 shadow-2xl backdrop-blur-xl sm:p-8">
          {children}
        </div>
      </div>
    </div>
  )
}
