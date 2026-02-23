import { Link } from 'react-router-dom'
import { Gift, Globe, Headphones, PenTool, ArrowRight, Sparkles } from 'lucide-react'

const deals = [
  {
    icon: Globe,
    accent: 'text-emerald-400',
    accentBg: 'bg-emerald-500/10 border-emerald-500/20',
    title: 'Buy a domain, get your first month free',
    plan: 'Basic plan — R39.99/mo',
    description:
      'Purchase any custom domain and your first month of the R39.99 Basic plan is on us. Start building with zero upfront cost.',
  },
  {
    icon: PenTool,
    accent: 'text-violet-400',
    accentBg: 'bg-violet-500/10 border-violet-500/20',
    title: 'We build your website',
    plan: 'Pro plan',
    description:
      'Upgrade to Pro and our team will design and build your first website for you — completely free, no templates.',
  },
  {
    icon: Globe,
    accent: 'text-blue-400',
    accentBg: 'bg-blue-500/10 border-blue-500/20',
    title: 'Free custom domain',
    plan: 'Pro plan',
    description:
      'Pro members get a free custom domain included with their plan. Pick any available .com, .co.za, or other TLD.',
  },
  {
    icon: Headphones,
    accent: 'text-amber-400',
    accentBg: 'bg-amber-500/10 border-amber-500/20',
    title: 'Dedicated human support',
    plan: 'Pro plan',
    description:
      'Get direct access to our support team. Real people, fast responses — not bots or ticket queues.',
  },
]

export default function DealsSection() {
  return (
    <section id="deals" className="relative py-8 sm:py-10">
      <div className="pointer-events-none absolute right-0 top-1/3 h-[500px] w-[500px] rounded-full bg-emerald-700/6 blur-3xl" />

      <div className="relative mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">

        <div className="text-center mb-10">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-400 mb-4">
            <Gift className="h-3 w-3" />
            Deals
          </span>
          <h2 className="text-3xl font-extrabold tracking-tight text-white sm:text-4xl md:text-5xl">
            More value, less cost
          </h2>
          <p className="mt-4 text-slate-400 text-base sm:text-lg max-w-lg mx-auto">
            Every paid plan comes loaded with extras. Here's what you unlock when you upgrade.
          </p>
        </div>

        <div className="grid gap-5 sm:grid-cols-2 max-w-3xl mx-auto">
          {deals.map((deal) => (
            <div
              key={deal.title}
              className="group relative rounded-2xl border border-white/[0.07] bg-white/[0.02] p-6 transition hover:border-white/15 hover:bg-white/[0.04]"
            >
              <div className="flex items-start gap-4">
                <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border ${deal.accentBg}`}>
                  <deal.icon className={`h-5 w-5 ${deal.accent}`} />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="text-sm font-bold text-white">{deal.title}</h3>
                  </div>
                  <span className={`inline-block rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide ${deal.accent} bg-white/5 mb-2`}>
                    {deal.plan}
                  </span>
                  <p className="text-sm text-slate-400 leading-relaxed">
                    {deal.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="mt-10 text-center">
          <Link
            to="/sign-up"
            className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 text-sm font-bold text-white shadow-lg shadow-emerald-900/30 transition hover:bg-emerald-500"
          >
            <Sparkles className="h-4 w-4" />
            Claim your deal
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    </section>
  )
}
