import { useState, useEffect, useRef } from 'react'
import { useAuth } from '../../context/auth-context'
import { api } from '../../lib/api'
import { useCurrency, POPULAR_CURRENCIES, getCurrencyName, getFlag } from '../../lib/currency'
import {
  CreditCard,
  Loader2,
  Check,
  Zap,
  Globe,
  HardDrive,
  Users,
  ChevronDown,
  AlertTriangle,
  XCircle,
  ArrowUpRight,
  Clock,
  Receipt,
  Shield,
  PenTool,
  Headphones,
  X,
} from 'lucide-react'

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
        className="group inline-flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-2.5 py-1.5 text-xs font-medium text-slate-300 transition hover:border-white/20 hover:bg-white/10"
      >
        <span className="text-sm leading-none">{getFlag(currency)}</span>
        <span>{currency}</span>
        <ChevronDown className={`h-3 w-3 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute right-0 z-50 mt-1.5 w-64 max-h-72 overflow-y-auto rounded-xl border border-white/10 bg-slate-900/95 backdrop-blur-xl shadow-2xl shadow-black/40 ring-1 ring-white/5">
          <div className="p-1">
            {POPULAR_CURRENCIES.map((c) => {
              const active = c === currency
              return (
                <button
                  key={c}
                  onClick={() => { setCurrency(c); setOpen(false) }}
                  className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition ${
                    active
                      ? 'bg-blue-600/15 text-blue-400'
                      : 'text-slate-300 hover:bg-white/[0.06]'
                  }`}
                >
                  <span className="text-base leading-none shrink-0">{getFlag(c)}</span>
                  <span className="font-semibold text-xs">{c}</span>
                  <span className="text-[11px] text-slate-500 truncate">{getCurrencyName(c)}</span>
                  {active && (
                    <Check className="ml-auto h-3 w-3 text-blue-400 shrink-0" />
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

const PLAN_DATA = {
  free: {
    features: ['1 website', '100 MB storage', 'AI builder & editor', 'Free subdomain', 'Basic analytics'],
    excluded: ['Custom domain', 'Dedicated support', 'Business email'],
  },
  basic: {
    features: [
      '3 websites', '2 GB storage', 'Buy a custom domain',
      'Buy a domain → first month of Basic free', 'Forms & file uploads',
      '2 000 emails/month', 'Priority AI',
    ],
    excluded: ['Free domain included', 'Dedicated support', 'Free website build'],
  },
  pro: {
    features: [
      '10 websites', '10 GB storage', 'Free custom domain included',
      'Dedicated human support', 'We build your first website free',
      'Business email', '10 000 emails/month', 'Advanced analytics', 'Team workspace',
    ],
    excluded: [],
  },
}

function PlanCard({ name, slug, zarCents, current, onSelect, format, currency, rates, upgrading, features, excluded }) {
  const priceDisplay = format(zarCents)
  const isUpgrade = !current && zarCents > 0
  const planFeatures = features || PLAN_DATA[slug]?.features || []
  const planExcluded = excluded || PLAN_DATA[slug]?.excluded || []

  return (
    <div className={`rounded-2xl border p-6 transition flex flex-col ${
      current
        ? 'border-blue-500/30 bg-blue-600/5 ring-1 ring-blue-500/20'
        : 'border-white/10 bg-white/[0.03] hover:border-white/20'
    }`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-base font-semibold text-white">{name}</h3>
          <p className="text-2xl font-bold text-white mt-1">
            {priceDisplay}
            {zarCents > 0 && <span className="text-sm font-normal text-slate-400">/mo</span>}
          </p>
          {rates && currency !== 'ZAR' && zarCents > 0 && (
            <p className="text-[11px] text-slate-500 mt-0.5">≈ R{Math.round(zarCents / 100)} ZAR</p>
          )}
        </div>
        {current && (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-600/20 px-2.5 py-0.5 text-[11px] font-medium text-blue-400">
            <Check className="h-3 w-3" />
            Current
          </span>
        )}
      </div>

      <ul className="space-y-2 mb-3 flex-1">
        {planFeatures.map((f, i) => (
          <li key={i} className="flex items-center gap-2 text-sm text-slate-400">
            <Check className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
            {f}
          </li>
        ))}
        {planExcluded.map((f, i) => (
          <li key={`x-${i}`} className="flex items-center gap-2 text-sm text-slate-600">
            <X className="h-3.5 w-3.5 text-slate-700 shrink-0" />
            {f}
          </li>
        ))}
      </ul>

      {!current && (
        <button
          onClick={onSelect}
          disabled={upgrading}
          className={`mt-auto w-full rounded-lg py-2 text-sm font-medium transition flex items-center justify-center gap-2 ${
            isUpgrade
              ? 'bg-blue-600 text-white hover:bg-blue-500 shadow-lg shadow-blue-900/30'
              : 'border border-white/10 bg-white/5 text-white hover:bg-white/10'
          } disabled:opacity-50`}
        >
          {upgrading ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <>
              {isUpgrade ? <ArrowUpRight className="h-3.5 w-3.5" /> : null}
              {zarCents === 0 ? 'Downgrade to Free' : 'Upgrade'}
            </>
          )}
        </button>
      )}
    </div>
  )
}

function UsageBar({ label, used, total, icon: Icon, unit }) {
  const pct = total > 0 ? Math.min((used / total) * 100, 100) : 0
  const overLimit = used > total && total > 0
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-sm text-slate-300">
          <Icon className="h-4 w-4 text-slate-500" />
          {label}
        </div>
        <span className={`text-xs ${overLimit ? 'text-red-400 font-medium' : 'text-slate-400'}`}>
          {used.toLocaleString()}{unit ? ` ${unit}` : ''} / {total.toLocaleString()}{unit ? ` ${unit}` : ''}
        </span>
      </div>
      <div className="h-2 rounded-full bg-white/5 overflow-hidden">
        <div
          className={`h-full rounded-full transition-all ${
            overLimit ? 'bg-red-500' : pct > 90 ? 'bg-red-500' : pct > 70 ? 'bg-amber-500' : 'bg-blue-500'
          }`}
          style={{ width: `${Math.min(pct, 100)}%` }}
        />
      </div>
      {overLimit && (
        <p className="text-[11px] text-red-400 flex items-center gap-1">
          <AlertTriangle className="h-3 w-3" />
          Over limit — upgrade your plan or data may be affected
        </p>
      )}
    </div>
  )
}

function WarningBanner({ type, failedCount, downgradeReason }) {
  if (type === 'past_due') {
    return (
      <div className="rounded-xl border border-amber-500/30 bg-amber-600/10 p-4 flex items-start gap-3">
        <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-amber-300">Payment past due</h3>
          <p className="text-xs text-amber-400/80 mt-1">
            We couldn't charge your card ({failedCount}/3 attempts).
            {failedCount >= 2
              ? ' Your plan will be cancelled after the next failed attempt and your domains will be disconnected.'
              : ' Please update your payment method to avoid service interruption.'}
          </p>
        </div>
      </div>
    )
  }

  if (type === 'downgraded') {
    return (
      <div className="rounded-xl border border-red-500/30 bg-red-600/10 p-4 flex items-start gap-3">
        <XCircle className="h-5 w-5 text-red-400 shrink-0 mt-0.5" />
        <div>
          <h3 className="text-sm font-semibold text-red-300">Plan cancelled — downgraded to Free</h3>
          <p className="text-xs text-red-400/80 mt-1">
            Your paid plan was cancelled due to failed payments. Custom domains have been disconnected.
            Upgrade again to restore your plan and reconnect domains.
          </p>
        </div>
      </div>
    )
  }

  return null
}

const QUOTA_LABELS = {
  sites: { label: 'Websites', icon: Globe },
  storage_public_mb: { label: 'Public Storage', icon: HardDrive, unit: 'MB' },
  storage_private_mb: { label: 'Private Storage', icon: HardDrive, unit: 'MB' },
  emails_monthly: { label: 'Emails / month', icon: Receipt },
  llm_tokens_flash: { label: 'AI Flash Tokens', icon: Zap },
  llm_tokens_pro: { label: 'AI Pro Tokens', icon: Shield },
  llm_tokens_flash_lite: { label: 'AI Lite Tokens', icon: Zap },
}

export default function Billing() {
  const { user, session } = useAuth()
  const { currency, setCurrency, rates, format } = useCurrency()

  const [loading, setLoading] = useState(true)
  const [subscription, setSubscription] = useState(null)
  const [quotas, setQuotas] = useState([])
  const [cards, setCards] = useState([])
  const [tiers, setTiers] = useState([])
  const [transactions, setTransactions] = useState([])
  const [upgrading, setUpgrading] = useState(null)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!user || !session?.access_token) return
    loadAll()
  }, [user, session?.access_token])

  async function loadAll() {
    setLoading(true)
    try {
      const [sub, q, c, t, tx] = await Promise.all([
        api('/billing/subscription', { token: session.access_token }).catch(() => null),
        api('/quotas', { token: session.access_token }).catch(() => ({ quotas: [] })),
        api('/billing/authorizations', { token: session.access_token }).catch(() => []),
        api('/billing/tiers', { token: session.access_token }).catch(() => ({ tiers: [] })),
        api('/billing/transactions', { token: session.access_token }).catch(() => ({ transactions: [] })),
      ])
      setSubscription(sub)
      setQuotas(q.quotas || [])
      setCards(Array.isArray(c) ? c : [])
      setTiers(t.tiers || [])
      setTransactions((tx.transactions || []).slice(0, 10))
    } catch (err) {
      console.error('Billing load error:', err)
    } finally {
      setLoading(false)
    }
  }

  async function handlePlanChange(tierSlug) {
    if (!session?.access_token) return
    setUpgrading(tierSlug)
    setError(null)
    try {
      await api('/billing/subscribe', {
        method: 'POST',
        token: session.access_token,
        body: { tier_slug: tierSlug },
      })
      await loadAll()
    } catch (err) {
      setError(err.body?.error || err.message || 'Failed to change plan')
    } finally {
      setUpgrading(null)
    }
  }

  async function handleAddCard() {
    if (!session?.access_token || !subscription) return
    try {
      const res = await api('/billing/initialize', {
        method: 'POST',
        token: session.access_token,
        body: {
          email: user.email,
          organization_id: user.organization_id,
          tier_id: subscription.tier.id,
          callback_url: window.location.origin + '/admin/billing',
        },
      })
      if (res.data?.authorization_url) {
        window.location.href = res.data.authorization_url
      }
    } catch (err) {
      setError(err.body?.error || err.message || 'Failed to initialize payment')
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="h-6 w-6 animate-spin text-slate-400" />
      </div>
    )
  }

  const currentSlug = subscription?.tier?.slug || 'free'
  const isPastDue = subscription?.status === 'past_due'
  const wasDowngraded = subscription?.downgrade_reason && subscription?.downgraded_at

  const overQuota = quotas.filter(q => q.used > q.limit && q.limit > 0)

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-xl font-bold text-white">Billing</h1>
          <p className="text-xs text-slate-500 mt-1">Manage your plan, usage and payments</p>
        </div>
        <CurrencyPicker currency={currency} setCurrency={setCurrency} />
      </div>

      {isPastDue && (
        <WarningBanner type="past_due" failedCount={subscription.failed_payment_count} />
      )}
      {wasDowngraded && !isPastDue && (
        <WarningBanner type="downgraded" downgradeReason={subscription.downgrade_reason} />
      )}
      {overQuota.length > 0 && !isPastDue && !wasDowngraded && (
        <div className="rounded-xl border border-amber-500/30 bg-amber-600/10 p-4 flex items-start gap-3">
          <AlertTriangle className="h-5 w-5 text-amber-400 shrink-0 mt-0.5" />
          <div>
            <h3 className="text-sm font-semibold text-amber-300">Over quota limit</h3>
            <p className="text-xs text-amber-400/80 mt-1">
              You've exceeded your limit on {overQuota.map(q => QUOTA_LABELS[q.quota_key]?.label || q.quota_key).join(', ')}.
              Upgrade your plan to avoid potential data loss.
            </p>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-600/10 p-3 flex items-center gap-2">
          <XCircle className="h-4 w-4 text-red-400 shrink-0" />
          <p className="text-sm text-red-300">{error}</p>
          <button onClick={() => setError(null)} className="ml-auto text-red-400 hover:text-red-300">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Quotas */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-center gap-2 mb-5">
          <Zap className="h-4 w-4 text-amber-400" />
          <h2 className="text-sm font-semibold text-white">Current Usage</h2>
          <span className="ml-auto inline-flex items-center rounded-full bg-blue-600/20 px-2.5 py-0.5 text-[11px] font-medium text-blue-400 capitalize">
            {subscription?.tier?.name || 'Free'} plan
          </span>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          {quotas
            .filter(q => QUOTA_LABELS[q.quota_key])
            .map((q) => {
              const meta = QUOTA_LABELS[q.quota_key]
              return (
                <UsageBar
                  key={q.quota_key}
                  icon={meta.icon}
                  label={meta.label}
                  used={q.used}
                  total={q.limit}
                  unit={meta.unit}
                />
              )
            })}
        </div>
      </div>

      {/* Plans */}
      <div>
        <h2 className="text-sm font-semibold text-white mb-4">Plans</h2>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-3">
          {tiers.map((tier) => (
            <PlanCard
              key={tier.id}
              name={tier.name}
              slug={tier.slug}
              zarCents={tier.price_cents}
              format={format}
              currency={currency}
              rates={rates}
              current={tier.slug === currentSlug}
              upgrading={upgrading === tier.slug}
              onSelect={() => handlePlanChange(tier.slug)}
            />
          ))}
        </div>
      </div>

      {/* Payment Methods */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
        <div className="flex items-center gap-2 mb-4">
          <CreditCard className="h-4 w-4 text-slate-400" />
          <h2 className="text-sm font-semibold text-white">Payment Methods</h2>
        </div>
        {cards.length === 0 ? (
          <div className="flex items-center justify-between rounded-lg border border-dashed border-white/10 bg-white/[0.02] p-4">
            <p className="text-sm text-slate-400">No payment method on file</p>
            <button
              onClick={handleAddCard}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/10"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Add Card
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {cards.map((card) => (
              <div key={card.id} className="flex items-center justify-between rounded-lg border border-white/10 bg-white/[0.02] p-3">
                <div className="flex items-center gap-3">
                  <CreditCard className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-sm text-white">
                      {card.brand || card.card_type || 'Card'} •••• {card.last4}
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Expires {card.exp_month}/{card.exp_year}
                      {card.bank ? ` · ${card.bank}` : ''}
                    </p>
                  </div>
                  {card.is_default && (
                    <span className="rounded-full bg-blue-600/20 px-2 py-0.5 text-[10px] font-medium text-blue-400">Default</span>
                  )}
                </div>
              </div>
            ))}
            <button
              onClick={handleAddCard}
              className="mt-2 inline-flex items-center gap-1.5 rounded-lg bg-white/5 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-white/10"
            >
              <CreditCard className="h-3.5 w-3.5" />
              Add Another Card
            </button>
          </div>
        )}
      </div>

      {/* Transaction History */}
      {transactions.length > 0 && (
        <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6">
          <div className="flex items-center gap-2 mb-4">
            <Receipt className="h-4 w-4 text-slate-400" />
            <h2 className="text-sm font-semibold text-white">Recent Transactions</h2>
          </div>
          <div className="space-y-1">
            {transactions.map((tx) => (
              <div key={tx.id} className="flex items-center justify-between rounded-lg px-3 py-2 hover:bg-white/[0.03] transition">
                <div className="flex items-center gap-3">
                  <div className={`h-2 w-2 rounded-full ${
                    tx.status === 'success' ? 'bg-emerald-400' : tx.status === 'failed' ? 'bg-red-400' : 'bg-amber-400'
                  }`} />
                  <div>
                    <p className="text-sm text-slate-300 capitalize">{(tx.charge_type || 'payment').replace(/_/g, ' ')}</p>
                    <p className="text-[11px] text-slate-600">
                      {new Date(tx.created_at).toLocaleDateString('en-ZA', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <p className={`text-sm font-medium ${tx.status === 'success' ? 'text-white' : 'text-red-400'}`}>
                    {format(tx.amount_cents)}
                  </p>
                  <p className={`text-[10px] capitalize ${
                    tx.status === 'success' ? 'text-emerald-500' : tx.status === 'failed' ? 'text-red-500' : 'text-amber-500'
                  }`}>
                    {tx.status}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
