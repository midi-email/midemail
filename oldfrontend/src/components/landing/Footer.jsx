import { Link } from 'react-router-dom'

function Logo() {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="28" height="28" className="text-blue-600 shrink-0" aria-hidden="true">
      <path d="M100 20 L170 60 L170 140 L100 180 L30 140 L30 60 Z" fill="currentColor" />
      <path d="M100 40 L100 160 M45 70 L155 130 M155 70 L45 130" fill="none" stroke="white" strokeWidth="12" strokeLinecap="round" />
      <circle cx="100" cy="100" r="20" fill="white" />
    </svg>
  )
}

const columns = [
  {
    heading: 'Product',
    links: [
      { label: 'Features', href: '#features' },
      { label: 'How it works', href: '#how-it-works' },
      { label: 'Pricing', href: '#pricing' },
    ],
  },
  {
    heading: 'Docs',
    links: [
      { label: 'Introduction', href: '/docs', internal: true },
      { label: 'Quick Start', href: '/docs/getting-started', internal: true },
      { label: 'The AI Chat', href: '/docs/chat', internal: true },
      { label: 'SEO & Site Files', href: '/docs/seo', internal: true },
    ],
  },
  {
    heading: 'Account',
    links: [
      { label: 'Sign up', href: '/sign-up', internal: true },
      { label: 'Sign in', href: '/sign-in', internal: true },
    ],
  },
  {
    heading: 'Legal',
    links: [
      { label: 'Privacy Policy', href: '/docs/privacy-policy', internal: true },
      { label: 'Terms of Service', href: '/docs/terms', internal: true },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="border-t border-white/[0.06]">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="py-12 lg:py-16 grid gap-10 md:grid-cols-5">

          {/* Brand */}
          <div className="md:col-span-1 space-y-4">
            <div className="flex items-center gap-2.5">
              <Logo />
              <span className="text-base font-bold text-white">WebCrft</span>
            </div>
            <p className="text-sm text-slate-500 leading-relaxed">
              The low-cost AI website builder. Describe it, build it, publish it.
            </p>
            <p className="text-xs text-slate-600">
              A product by Webcrft Labs (PTY) in partnership with{' '}
              <a
                href="https://exolution.co.za"
                target="_blank"
                rel="noopener noreferrer"
                className="text-slate-500 hover:text-white transition"
              >
                Exolution Technologies (PTY)
              </a>
            </p>
          </div>

          {/* Link columns */}
          <div className="md:col-span-4 grid grid-cols-2 sm:grid-cols-4 gap-8">
            {columns.map(({ heading, links }) => (
              <div key={heading}>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-4">
                  {heading}
                </h4>
                <ul className="space-y-3">
                  {links.map(({ label, href, internal }) => (
                    <li key={label}>
                      {internal ? (
                        <Link
                          to={href}
                          className="text-sm text-slate-400 hover:text-white transition"
                        >
                          {label}
                        </Link>
                      ) : (
                        <a
                          href={href}
                          className="text-sm text-slate-400 hover:text-white transition"
                        >
                          {label}
                        </a>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="border-t border-white/[0.06] py-6 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-slate-600">© 2026 Webcrft Labs (PTY). All rights reserved.</p>
          <div className="flex items-center gap-1.5 text-xs text-slate-500">
            <span aria-label="South African flag">🇿🇦</span>
            <span>Made in South Africa</span>
          </div>
          <p className="text-xs text-slate-600">
            In partnership with{' '}
            <a
              href="https://exolution.co.za"
              target="_blank"
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-white transition"
            >
              Exolution Technologies (PTY)
            </a>
          </p>
        </div>
      </div>
    </footer>
  )
}
