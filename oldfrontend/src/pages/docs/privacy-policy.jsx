import DocsLayout, {
  DocHeading,
  DocSection,
  DocSection3,
  Callout,
  DocNav,
} from '../../layouts/docs-layout'

const COMPANY = 'Webcraft (Pty)'
const TRADING_AS = 'WebCrft'
const EMAIL = 'privacy@webcrft.com'
const EFFECTIVE = '1 January 2026'

export default function PrivacyPolicy() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Legal"
        title="Privacy Policy"
        description={`This Privacy Policy explains how ${COMPANY}, trading as ${TRADING_AS}, collects, uses, and protects your personal information.`}
      />

      <p className="text-sm text-slate-500 mb-8 -mt-4">
        Effective date: {EFFECTIVE} &nbsp;·&nbsp; Applies to: webcrft.com and all related services
      </p>

      <DocSection title="1. Who We Are" id="who">
        <p>
          This website and platform is operated by <strong className="text-slate-200">{COMPANY}</strong>, a company registered in South Africa, trading as <strong className="text-slate-200">{TRADING_AS}</strong> (also referred to as "WebCraft"). References to "we", "us", or "our" in this policy refer to {COMPANY}.
        </p>
        <p>
          We are an em-powered independent venture, built and supported by <a href="https://exolution.co.za" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-white underline">Exolution</a>. We are not a product of Exolution — we are an independent entity that uses Exolution's infrastructure and expertise.
        </p>
        <p>
          For privacy-related queries, contact us at{' '}
          <a href={`mailto:${EMAIL}`} className="text-blue-400 hover:text-white underline">{EMAIL}</a>.
        </p>
      </DocSection>

      <DocSection title="2. Information We Collect" id="collect">
        <DocSection3 title="Account Information">
          <p>When you create an account, we collect:</p>
          <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
            <li>Your email address</li>
            <li>Your full name (optional, set in profile settings)</li>
            <li>A hashed password (we never store passwords in plain text)</li>
            <li>Your organisation name</li>
          </ul>
        </DocSection3>
        <DocSection3 title="Usage & Platform Data">
          <p>When you use the platform, we collect:</p>
          <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
            <li>Sites you create and the HTML code for those sites</li>
            <li>Media files you upload to the media library</li>
            <li>Chat conversation history with the AI assistant</li>
            <li>Analytics data collected on your published sites (visitor counts, page views, device types)</li>
          </ul>
        </DocSection3>
        <DocSection3 title="Payment Information">
          <p>
            Payments are processed by <strong className="text-slate-200">Paystack</strong>. We do not store your card details on our servers. We only store a record of your subscription status, plan tier, and payment reference numbers.
          </p>
        </DocSection3>
        <DocSection3 title="Technical Data">
          <p>
            We may collect standard web server logs including IP addresses, browser type, referring URLs, and timestamps. IP addresses are used only for country-level analytics and are not stored permanently.
          </p>
        </DocSection3>
      </DocSection>

      <DocSection title="3. How We Use Your Information" id="use">
        <p>We use the information we collect to:</p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>Provide, operate, and improve the {TRADING_AS} platform</li>
          <li>Process payments and manage your subscription</li>
          <li>Respond to support requests and communications</li>
          <li>Send service-related emails (account activation, password resets, billing notifications)</li>
          <li>Display aggregated analytics on your dashboard</li>
          <li>Maintain security and prevent fraud or abuse</li>
          <li>Comply with legal obligations</li>
        </ul>
        <p>
          We do <strong className="text-slate-200">not</strong> sell your personal information to third parties. We do not use your data or your site content to train AI models.
        </p>
      </DocSection>

      <DocSection title="4. AI Chat Data" id="ai">
        <p>
          {TRADING_AS} uses <strong className="text-slate-200">Google Gemini</strong> to power the AI chat feature. When you send a message, the content of that message (including any images attached) is sent to Google's API for processing. Please refer to{' '}
          <a
            href="https://policies.google.com/privacy"
            target="_blank"
            rel="noopener noreferrer"
            className="text-blue-400 hover:text-white underline"
          >
            Google's Privacy Policy
          </a>{' '}
          for details on how they handle API data.
        </p>
        <p>
          Conversation history is stored on our servers so you can review past interactions. You can request deletion of your conversation history at any time by contacting us.
        </p>
        <Callout type="info">
          Avoid sharing sensitive personal information (ID numbers, banking details, passwords) in the AI chat. Treat conversations as you would any internet service.
        </Callout>
      </DocSection>

      <DocSection title="5. Cookies & Tracking" id="cookies">
        <p>
          {TRADING_AS} uses a minimal number of cookies:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li><strong className="text-slate-200">Authentication cookies</strong> — set by Supabase to maintain your logged-in session. These are essential and cannot be disabled.</li>
          <li><strong className="text-slate-200">No advertising or tracking cookies</strong> — we do not use Google Analytics, Facebook Pixel, or any third-party advertising trackers on the {TRADING_AS} platform.</li>
        </ul>
        <p>
          The analytics system on your <em>published sites</em> is a first-party system that does not use cookies. It tracks page views and sessions via hashed identifiers only.
        </p>
      </DocSection>

      <DocSection title="6. Data Sharing" id="sharing">
        <p>We share data with the following service providers to operate the platform:</p>
        <div className="space-y-2 mt-2">
          {[
            { provider: 'Supabase', purpose: 'Authentication, database hosting, and file storage (South Africa / EU region)' },
            { provider: 'Google (Gemini API)', purpose: 'AI chat processing' },
            { provider: 'Paystack', purpose: 'Payment processing (South Africa)' },
          ].map(({ provider, purpose }) => (
            <div key={provider} className="flex gap-3 rounded-xl border border-white/[0.08] bg-slate-900/50 p-3.5 text-sm">
              <strong className="text-slate-200 shrink-0 w-28">{provider}</strong>
              <span className="text-slate-400">{purpose}</span>
            </div>
          ))}
        </div>
        <p className="mt-3">
          We do not share your data with any other third parties unless required by South African law or a valid court order.
        </p>
      </DocSection>

      <DocSection title="7. Your Rights Under POPIA" id="popia">
        <p>
          As a South African company, {COMPANY} complies with the <strong className="text-slate-200">Protection of Personal Information Act (POPIA)</strong>. You have the right to:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>Know what personal information we hold about you</li>
          <li>Request correction of inaccurate information</li>
          <li>Request deletion of your personal information</li>
          <li>Object to the processing of your personal information</li>
          <li>Lodge a complaint with the <a href="https://www.justice.gov.za/inforeg/" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-white underline">Information Regulator</a></li>
        </ul>
        <p>
          To exercise any of these rights, email us at{' '}
          <a href={`mailto:${EMAIL}`} className="text-blue-400 hover:text-white underline">{EMAIL}</a>.{' '}
          We will respond within 30 days.
        </p>
      </DocSection>

      <DocSection title="8. Data Retention" id="retention">
        <p>
          We retain your account data for as long as your account is active. If you delete your account:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>Your profile, sites, media, and chat history are permanently deleted within 30 days</li>
          <li>Billing records are retained for 7 years as required by South African tax law</li>
          <li>Anonymised, aggregated analytics data may be retained indefinitely</li>
        </ul>
      </DocSection>

      <DocSection title="9. Security" id="security">
        <p>
          We take reasonable technical and organisational measures to protect your personal information, including:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>All data transmitted over HTTPS / TLS</li>
          <li>Passwords hashed using bcrypt (handled by Supabase Auth)</li>
          <li>Database access restricted to authorised services only</li>
          <li>Regular security reviews of third-party dependencies</li>
        </ul>
        <p>
          No system is completely secure. If you discover a security vulnerability, please disclose it responsibly by emailing{' '}
          <a href="mailto:security@webcrft.com" className="text-blue-400 hover:text-white underline">security@webcrft.com</a>.
        </p>
      </DocSection>

      <DocSection title="10. Changes to This Policy" id="changes">
        <p>
          We may update this Privacy Policy from time to time. If we make material changes, we will notify registered users by email and update the effective date above. Continued use of the platform after changes are published constitutes acceptance of the updated policy.
        </p>
      </DocSection>

      <DocSection title="11. Contact" id="contact">
        <p>
          Questions about this policy? Contact us:
        </p>
        <div className="rounded-xl border border-white/[0.08] bg-slate-900/50 p-4 text-sm space-y-1.5 mt-3">
          <p className="text-slate-200 font-semibold">{COMPANY}</p>
          <p className="text-slate-400">Trading as {TRADING_AS} (WebCraft)</p>
          <p className="text-slate-400">South Africa</p>
          <p>
            <a href={`mailto:${EMAIL}`} className="text-blue-400 hover:text-white underline">{EMAIL}</a>
          </p>
        </div>
      </DocSection>

      <DocNav
        prev={{ href: '/docs/billing', label: 'Billing & Plans' }}
        next={{ href: '/docs/terms', label: 'Terms of Service' }}
      />
    </DocsLayout>
  )
}
