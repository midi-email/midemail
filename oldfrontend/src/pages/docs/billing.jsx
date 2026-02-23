import { Link } from 'react-router-dom'
import DocsLayout, {
  DocHeading,
  DocSection,
  DocSection3,
  Callout,
  ImagePlaceholder,
  DocNav,
} from '../../layouts/docs-layout'

const plans = [
  {
    name: 'Starter',
    price: 'R19',
    period: '/month',
    features: [
      'Up to 3 sites',
      'WebCrft subdomain (yoursitename.webcrft.com)',
      'Unlimited AI chat',
      'Media library (500 MB storage)',
      'Built-in analytics',
      'Email support',
    ],
    limits: ['No custom domains', 'No team members'],
  },
  {
    name: 'Pro',
    price: 'R99',
    period: '/month',
    highlight: true,
    features: [
      'Unlimited sites',
      'Custom domain support',
      'Unlimited AI chat',
      'Media library (10 GB storage)',
      'Built-in analytics',
      'Team members (up to 5)',
      'Priority support',
    ],
    limits: [],
  },
]

export default function BillingDocs() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Advanced"
        title="Billing & Plans"
        description="WebCrft offers simple, affordable pricing with no hidden fees. Payments are processed securely via Paystack."
      />

      <DocSection title="Plans" id="plans">
        <div className="grid gap-4 sm:grid-cols-2 mt-2">
          {plans.map(({ name, price, period, features, limits, highlight }) => (
            <div
              key={name}
              className={`rounded-xl border p-5 ${
                highlight
                  ? 'border-blue-500/40 bg-blue-950/20'
                  : 'border-white/[0.08] bg-slate-900/50'
              }`}
            >
              {highlight && (
                <span className="inline-block mb-2 rounded-full bg-blue-600/20 border border-blue-500/20 px-2.5 py-0.5 text-[10px] font-semibold text-blue-400 uppercase tracking-wider">
                  Most Popular
                </span>
              )}
              <h3 className="text-lg font-bold text-white">{name}</h3>
              <div className="mt-1 mb-4">
                <span className="text-3xl font-bold text-white">{price}</span>
                <span className="text-slate-500 text-sm">{period}</span>
              </div>
              <ul className="space-y-2 mb-3">
                {features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm">
                    <span className="text-emerald-400 mt-0.5 shrink-0">✓</span>
                    <span className="text-slate-300">{f}</span>
                  </li>
                ))}
                {limits.map((l) => (
                  <li key={l} className="flex items-start gap-2 text-sm">
                    <span className="text-slate-600 mt-0.5 shrink-0">✗</span>
                    <span className="text-slate-500">{l}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <Callout type="tip">
          Not sure which plan is right for you? Start on Starter — you can upgrade to Pro at any time without losing any data.
        </Callout>
      </DocSection>

      <DocSection title="Payment" id="payment">
        <p>
          WebCrft uses <strong className="text-slate-200">Paystack</strong> to process payments securely. We accept:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>Visa and Mastercard (credit and debit)</li>
          <li>EFT (Electronic Funds Transfer)</li>
          <li>Instant EFT via selected South African banks</li>
        </ul>
        <p>
          All payments are made in <strong className="text-slate-200">South African Rand (ZAR)</strong>. Billing is monthly with no long-term contract required.
        </p>
        <ImagePlaceholder label="Screenshot: Billing page — plan selection and payment form" />
      </DocSection>

      <DocSection title="Managing Your Subscription" id="manage">
        <DocSection3 title="Upgrading to Pro">
          <p>
            Go to <strong className="text-slate-200">Billing</strong> in the sidebar. Select the Pro plan and complete payment via Paystack. Your plan upgrades immediately and custom domain support is unlocked.
          </p>
        </DocSection3>
        <DocSection3 title="Cancelling">
          <p>
            You can cancel your subscription at any time from the Billing page. Your plan remains active until the end of the current billing period. After that, your account reverts to the Starter plan.
          </p>
          <Callout type="warning">
            If you have custom domains connected on a Pro plan and downgrade to Starter, those custom domain connections will be deactivated. Your sites will revert to their WebCrft subdomains.
          </Callout>
        </DocSection3>
        <DocSection3 title="Billing History">
          <p>
            All previous invoices and transactions are listed in the Billing section. You can download PDF invoices for your records.
          </p>
          <ImagePlaceholder label="Screenshot: Billing history with invoices list" aspect="4/2" />
        </DocSection3>
      </DocSection>

      <DocSection title="Refund Policy" id="refunds">
        <p>
          If you are not satisfied with WebCrft within the first 7 days of your first paid subscription, contact us at <a href="mailto:support@webcrft.com" className="text-blue-400 hover:text-white underline">support@webcrft.com</a> for a full refund.
        </p>
        <p>
          After 7 days, refunds are handled on a case-by-case basis. Monthly subscriptions are not automatically refunded for unused time.
        </p>
      </DocSection>

      <DocSection title="Usage Limits" id="limits">
        <div className="rounded-xl border border-white/[0.08] overflow-hidden mt-2">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-slate-800 border-b border-white/[0.07]">
                <th className="text-left px-4 py-3 text-slate-400 font-semibold">Feature</th>
                <th className="text-left px-4 py-3 text-slate-400 font-semibold">Starter</th>
                <th className="text-left px-4 py-3 text-slate-400 font-semibold">Pro</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/[0.05]">
              {[
                ['Sites', '3', 'Unlimited'],
                ['Custom domains', '—', 'Unlimited'],
                ['Media storage', '500 MB', '10 GB'],
                ['AI chat messages', 'Unlimited', 'Unlimited'],
                ['Team members', '—', '5'],
                ['Analytics', 'Included', 'Included'],
                ['Support', 'Email', 'Priority email'],
              ].map(([feature, starter, pro]) => (
                <tr key={feature} className="bg-slate-900/50">
                  <td className="px-4 py-2.5 text-slate-300">{feature}</td>
                  <td className="px-4 py-2.5 text-slate-400">{starter}</td>
                  <td className="px-4 py-2.5 text-blue-300">{pro}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </DocSection>

      <DocNav
        prev={{ href: '/docs/team', label: 'Team & Organisations' }}
        next={{ href: '/docs/privacy-policy', label: 'Privacy Policy' }}
      />
    </DocsLayout>
  )
}
