import DocsLayout, {
  DocHeading,
  DocSection,
  DocSection3,
  Callout,
  DocNav,
} from '../../layouts/docs-layout'

const COMPANY = 'Webcraft (Pty)'
const TRADING_AS = 'WebCrft'
const EMAIL = 'legal@webcrft.com'
const EFFECTIVE = '1 January 2026'

export default function TermsOfService() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Legal"
        title="Terms of Service"
        description={`These Terms govern your use of the ${TRADING_AS} platform, operated by ${COMPANY}.`}
      />

      <p className="text-sm text-slate-500 mb-8 -mt-4">
        Effective date: {EFFECTIVE} &nbsp;·&nbsp; Applies to: webcrft.com and all related services
      </p>

      <DocSection title="1. About Us" id="about">
        <p>
          The {TRADING_AS} platform is owned and operated by <strong className="text-slate-200">{COMPANY}</strong>, a company registered in South Africa, trading as <strong className="text-slate-200">{TRADING_AS}</strong> (also referred to as "WebCraft"). References to "we", "us", or "our" refer to {COMPANY}.
        </p>
        <p>
          By creating an account or using the platform, you ("the user") agree to be bound by these Terms of Service. If you do not agree, you may not use the platform.
        </p>
      </DocSection>

      <DocSection title="2. Use of the Platform" id="use">
        <DocSection3 title="Eligibility">
          <p>
            You must be at least 18 years old to create an account and use the {TRADING_AS} platform. By signing up, you confirm that you meet this requirement.
          </p>
        </DocSection3>
        <DocSection3 title="Account Responsibility">
          <p>
            You are responsible for maintaining the confidentiality of your account credentials. You are responsible for all activity that occurs under your account, including activity by team members in your organisation. Notify us immediately at{' '}
            <a href={`mailto:${EMAIL}`} className="text-blue-400 hover:text-white underline">{EMAIL}</a>{' '}
            if you suspect unauthorised access.
          </p>
        </DocSection3>
        <DocSection3 title="Acceptable Use">
          <p>
            You agree not to use the {TRADING_AS} platform to:
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
            <li>Create or host content that is illegal, harmful, defamatory, or fraudulent</li>
            <li>Distribute spam, malware, or phishing content through your published sites</li>
            <li>Violate the intellectual property rights of any third party</li>
            <li>Attempt to gain unauthorised access to our systems or other users' accounts</li>
            <li>Conduct automated scraping, crawling, or data harvesting of the platform</li>
            <li>Resell or sublicense the platform without express written permission</li>
            <li>Use the AI assistant to generate content that violates these terms or applicable law</li>
          </ul>
        </DocSection3>
        <Callout type="warning">
          We reserve the right to suspend or terminate accounts that violate these terms, with or without prior notice, at our sole discretion.
        </Callout>
      </DocSection>

      <DocSection title="3. Your Content" id="content">
        <p>
          You retain full ownership of the websites, code, images, and other content you create and upload to the platform ("Your Content"). By using {TRADING_AS}, you grant us a non-exclusive, royalty-free licence to host, store, process, and display Your Content solely for the purpose of providing the platform to you.
        </p>
        <p>
          You are solely responsible for ensuring that Your Content does not infringe any third-party intellectual property rights and complies with all applicable laws.
        </p>
        <p>
          We do not claim ownership over any site you build, and we do not use your content or conversation history to train AI models.
        </p>
      </DocSection>

      <DocSection title="4. AI-Generated Content" id="ai">
        <p>
          The {TRADING_AS} platform uses AI (Google Gemini) to generate website code and content at your direction. You acknowledge that:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>AI-generated content may occasionally contain errors, inaccuracies, or unintended outputs</li>
          <li>You are responsible for reviewing AI-generated content before publishing it</li>
          <li>We make no guarantees about the accuracy, completeness, or fitness of AI-generated output for any particular purpose</li>
          <li>Any AI-generated content that you publish becomes Your Content and your responsibility</li>
        </ul>
      </DocSection>

      <DocSection title="5. Subscriptions & Billing" id="billing">
        <DocSection3 title="Plans">
          <p>
            {TRADING_AS} offers paid subscription plans (Starter and Pro). Pricing is displayed at{' '}
            <a href="/#pricing" className="text-blue-400 hover:text-white underline">webcrft.com/#pricing</a>{' '}
            and is in South African Rand (ZAR). Prices exclude VAT unless stated otherwise.
          </p>
        </DocSection3>
        <DocSection3 title="Billing Cycle">
          <p>
            Subscriptions are billed monthly from the date of signup. Payments are processed by Paystack. By subscribing, you authorise us to charge your payment method on a recurring monthly basis until you cancel.
          </p>
        </DocSection3>
        <DocSection3 title="Cancellation">
          <p>
            You may cancel your subscription at any time. Cancellation takes effect at the end of the current billing period. No partial refunds are issued for unused time, except within the 7-day satisfaction guarantee for first-time subscribers (see our{' '}
            <a href="/docs/billing" className="text-blue-400 hover:text-white underline">Billing guide</a>).
          </p>
        </DocSection3>
        <DocSection3 title="Price Changes">
          <p>
            We reserve the right to change subscription prices. We will give at least 30 days' notice of any price change via email. Continued use after the effective date constitutes acceptance of the new price.
          </p>
        </DocSection3>
      </DocSection>

      <DocSection title="6. Availability & Uptime" id="uptime">
        <p>
          We aim to provide a reliable and available service, but we do not guarantee uninterrupted uptime. The platform may be temporarily unavailable due to scheduled maintenance, third-party service outages, or circumstances beyond our control.
        </p>
        <p>
          We are not liable for any loss or damage resulting from platform downtime, data loss, or service interruptions.
        </p>
      </DocSection>

      <DocSection title="7. Intellectual Property" id="ip">
        <p>
          The {TRADING_AS} name, logo, platform design, and documentation are the intellectual property of {COMPANY}. You may not reproduce, distribute, or create derivative works of our brand or platform without express written consent.
        </p>
        <p>
          The open-source libraries and tools used in the platform (React, Tailwind CSS, Alpine.js, etc.) remain the property of their respective owners and are subject to their own licences.
        </p>
      </DocSection>

      <DocSection title="8. Limitation of Liability" id="liability">
        <p>
          To the maximum extent permitted by South African law, {COMPANY} is not liable for:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>Indirect, incidental, or consequential damages arising from your use of the platform</li>
          <li>Loss of data, revenue, or business opportunities</li>
          <li>Damages caused by third-party services (Google Gemini, Paystack, Supabase)</li>
          <li>Inaccuracies in AI-generated content that you publish</li>
        </ul>
        <p>
          Our total liability to you for any claim arising from these terms or your use of the platform is limited to the amount you paid us in the 3 months preceding the claim.
        </p>
      </DocSection>

      <DocSection title="9. Termination" id="termination">
        <p>
          Either party may terminate the agreement at any time. You may terminate by cancelling your subscription and deleting your account. We may terminate or suspend your account for violations of these terms.
        </p>
        <p>
          Upon termination, your access to the platform ceases. Your sites will be taken offline and your data will be deleted within 30 days, except where retention is required by law.
        </p>
      </DocSection>

      <DocSection title="10. Governing Law" id="law">
        <p>
          These Terms are governed by the laws of the <strong className="text-slate-200">Republic of South Africa</strong>. Any disputes arising from these Terms or your use of the platform shall be subject to the exclusive jurisdiction of the courts of South Africa.
        </p>
        <p>
          We encourage users to first attempt to resolve disputes amicably by contacting us at{' '}
          <a href={`mailto:${EMAIL}`} className="text-blue-400 hover:text-white underline">{EMAIL}</a>.
        </p>
      </DocSection>

      <DocSection title="11. Changes to These Terms" id="changes">
        <p>
          We may update these Terms from time to time. Material changes will be communicated via email to registered users at least 14 days before they take effect. The effective date at the top of this document will be updated accordingly.
        </p>
        <p>
          Continued use of the platform after changes take effect constitutes your acceptance of the revised Terms.
        </p>
      </DocSection>

      <DocSection title="12. Contact" id="contact">
        <p>
          Legal and Terms enquiries:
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
        prev={{ href: '/docs/privacy-policy', label: 'Privacy Policy' }}
      />
    </DocsLayout>
  )
}
