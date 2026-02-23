import { Link } from 'react-router-dom'
import { Check, ArrowRight, Sparkles, Zap, ChevronDown, X } from 'lucide-react'
import { useState, useRef, useEffect } from 'react'
import { useCurrency, POPULAR_CURRENCIES, getCurrencyName, getFlag } from '../../lib/currency'

const plans = [
  {
    name: 'Free',
    tagline: 'Build your first website at no cost',
    zarCents: 0,
    period: '',
    cta: 'Start for free',
    highlight: false,
    features: [
      '1 website',
      'AI site builder & chat editor',
      'Raw code editing',
      'Media library (100 MB)',
      'Free subdomain (yoursite.pty.it.com)',
      'SSL & global CDN hosting',
      'Basic analytics',
    ],
    excluded: [
      'Custom domain',
      'Dedicated support',
    ],
  },
  {
    name: 'Basic',
    tagline: 'For growing businesses',
    zarCents: 3999,
    period: '/mo',
    cta: 'Get started',
    highlight: true,
    badge: 'Most popular',
    features: [
      '1 website',
      'Everything in Free',
      'Buy a domain → first month of Basic free',
      'Forms with email notifications',
      'Media library (100 MB)',
      'Priority AI processing',
      'Analytics',
      'Team workspace & roles',
    ],
    excluded: [
      'Free domain included',
      'Dedicated support',
      'Free website build',
    ],
  },
  {
    name: 'Pro',
    tagline: 'Full power for professionals',
    zarCents: 9999,
    period: '/mo',
    cta: 'Get started',
    highlight: false,
    features: [
      '3 websites',
      'Everything in Basic',
      'Free custom domain included',
      'Dedicated human support',
      'We build your first website for free',
      'Media library (1 GB)',
      'Advanced analytics',
      'Team workspace & roles',
    ],
    excluded: [],
  },
]

function CurrencyPicker({ currency, setCurrency }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    function onClickOutside(e) {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  return (
    <div className="relative inline-block" ref={ref}>
      <button
        onClick={() => setOpen(!open)}
        className="group inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] pl-3 pr-3.5 py-2 text-sm font-medium text-slate-200 transition hover:border-white/20 hover:bg-white/[0.08]"
      >
        <span className="text-base leading-none">{getFlag(currency)}</span>
        <span>{currency}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-slate-500 transition-transform group-hover:text-slate-300 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute left-1/2 -translate-x-1/2 z-50 mt-2.5 w-72 max-h-80 overflow-y-auto rounded-2xl border border-white/10 bg-slate-900/95 backdrop-blur-xl shadow-2xl shadow-black/40 ring-1 ring-white/5">
          <div className="p-1.5">
            {POPULAR_CURRENCIES.map((c) => {
              const active = c === currency
              return (
                <button
                  key={c}
                  onClick={() => { setCurrency(c); setOpen(false) }}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                    active
                      ? 'bg-blue-600/15 text-blue-400'
                      : 'text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="text-lg leading-none shrink-0">{getFlag(c)}</span>
                  <span className="font-semibold text-sm">{c}</span>
                  <span className="text-xs text-slate-500 truncate">{getCurrencyName(c)}</span>
                  {active && (
                    <Check className="ml-auto h-3.5 w-3.5 text-blue-400 shrink-0" />
                  )}
                </button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}

export default function PricingSection() {
  const { currency, setCurrency, rates, format } = useCurrency()

  return (
    <section id="pricing" className="relative py-16 sm:py-20">

      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[600px] w-[600px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-700/8 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        <div className="text-center mb-14 sm:mb-18">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-xs font-medium text-blue-400 mb-4">
            <Zap className="h-3 w-3" />
            Pricing
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            Affordable plans, zero surprises
          </h2>
          <p className="mt-4 text-slate-400 text-base sm:text-lg max-w-lg mx-auto">
            Everything included — AI builder, forms, media, hosting. No hidden fees, no contracts.
          </p>
          <div className="mt-5 flex justify-center">
            <CurrencyPicker currency={currency} setCurrency={setCurrency} />
          </div>
        </div>

        <div className="grid gap-6 sm:grid-cols-3 max-w-4xl mx-auto">
          {plans.map((plan) => (
            <div
              key={plan.name}
              className={`relative flex flex-col rounded-2xl border p-8 transition ${
                plan.highlight
                  ? 'border-blue-500/40 bg-blue-600/[0.07] shadow-2xl shadow-blue-900/20'
                  : 'border-white/[0.07] bg-white/[0.02] hover:border-white/15'
              }`}
            >
              {plan.badge && (
                <div className="absolute -top-px right-6">
                  <div className="rounded-b-lg bg-blue-600 px-3 py-1 text-[11px] font-bold text-white shadow-lg">
                    {plan.badge}
                  </div>
                </div>
              )}

              <div className="mb-6">
                <h3 className="text-lg font-bold text-white">{plan.name}</h3>
                <p className="text-sm text-slate-500 mt-0.5">{plan.tagline}</p>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-extrabold text-white">
                    {format(plan.zarCents)}
                  </span>
                  <span className="text-slate-400 text-sm">{plan.period}</span>
                </div>
                {rates && currency !== 'ZAR' && plan.zarCents > 0 && (
                  <p className="mt-1 text-xs text-slate-500">
                    ≈ R{Math.round(plan.zarCents / 100)} ZAR
                  </p>
                )}
              </div>

              <ul className="space-y-3 flex-1 mb-4">
                {plan.features.map((f) => (
                  <li key={f} className="flex items-start gap-2.5">
                    <div className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-blue-600/20">
                      <Check className="h-2.5 w-2.5 text-blue-400" />
                    </div>
                    <span className="text-sm text-slate-300">{f}</span>
                  </li>
                ))}
              </ul>

              {plan.excluded.length > 0 && (
                <ul className="space-y-2 mb-8 pt-3 border-t border-white/5">
                  {plan.excluded.map((f) => (
                    <li key={f} className="flex items-start gap-2.5">
                      <div className="mt-0.5 flex h-4 w-4 flex-shrink-0 items-center justify-center rounded-full bg-white/5">
                        <X className="h-2.5 w-2.5 text-slate-600" />
                      </div>
                      <span className="text-sm text-slate-600">{f}</span>
                    </li>
                  ))}
                </ul>
              )}

              <Link
                to="/sign-up"
                className={`mt-auto flex items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold transition ${
                  plan.highlight
                    ? 'bg-blue-600 text-white shadow-lg shadow-blue-900/40 hover:bg-blue-500'
                    : 'border border-white/10 bg-white/5 text-slate-300 hover:bg-white/10 hover:text-white'
                }`}
              >
                {plan.highlight && <Sparkles className="h-3.5 w-3.5" />}
                {plan.cta}
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          ))}
        </div>

        <p className="mt-10 text-center text-sm text-slate-600">
          No credit card required to start. Upgrade or cancel any time.
        </p>
      </div>
    </section>
  )
}
