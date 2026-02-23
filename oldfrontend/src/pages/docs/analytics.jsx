import DocsLayout, {
  DocHeading,
  DocSection,
  DocSection3,
  Callout,
  ImagePlaceholder,
  CodeBlock,
  DocNav,
} from '../../layouts/docs-layout'

export default function AnalyticsDocs() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Advanced"
        title="Analytics"
        description="Track visitors, sessions, page views, and device types across all your sites with WebCrft's built-in analytics — no third-party scripts required."
      />

      <DocSection title="Overview" id="overview">
        <p>
          WebCrft includes <strong className="text-slate-200">privacy-respecting analytics</strong> that automatically track visitor activity across all published sites. You get the insights you need without adding cookies or slowing down your pages.
        </p>
        <p>
          Analytics data is collected by the WebCrft backend and displayed in your dashboard under the <strong className="text-slate-200">Analytics</strong> section.
        </p>
        <ImagePlaceholder label="Screenshot: Analytics dashboard — metrics cards and page view chart" />
      </DocSection>

      <DocSection title="What Gets Tracked" id="data">
        <div className="grid gap-3 sm:grid-cols-2 mt-2">
          {[
            { metric: 'Visitors', desc: 'Unique visitors identified by session. No personal data is stored.' },
            { metric: 'Sessions', desc: 'Individual browsing sessions. A new session starts after 30 minutes of inactivity.' },
            { metric: 'Page Views', desc: 'Each page load, including repeat views. Shows which pages are most popular.' },
            { metric: 'Device Types', desc: 'Whether visitors use desktop, tablet, or mobile — based on User-Agent.' },
            { metric: 'Top Pages', desc: 'A ranked list of your most-viewed pages.' },
            { metric: 'Locations', desc: 'Country-level data showing where your visitors come from.' },
          ].map(({ metric, desc }) => (
            <div key={metric} className="rounded-xl border border-white/[0.08] bg-slate-900/50 p-4">
              <h3 className="text-sm font-semibold text-white mb-1">{metric}</h3>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </DocSection>

      <DocSection title="Viewing Analytics" id="viewing">
        <DocSection3 title="Analytics Dashboard">
          <p>
            Navigate to <strong className="text-slate-200">Analytics</strong> in the sidebar. The dashboard shows:
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
            <li>Key metrics for the selected date range</li>
            <li>A line chart of page views and sessions over time</li>
            <li>Top pages ranked by view count</li>
            <li>Device breakdown (desktop / tablet / mobile)</li>
            <li>Visitor locations by country</li>
          </ul>
          <ImagePlaceholder label="Screenshot: Analytics page views chart with date range picker" />
        </DocSection3>
        <DocSection3 title="Date Range Filtering">
          <p>
            Use the date range picker to filter analytics to a specific time window — last 7 days, last 30 days, last 90 days, or a custom range.
          </p>
        </DocSection3>
      </DocSection>

      <DocSection title="How Data is Collected" id="collection">
        <p>
          Analytics data is collected by a lightweight script that makes a request to the WebCrft backend on each page load. The script records:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>The page URL being viewed</li>
          <li>A hashed session identifier (no cookies, no persistent user tracking)</li>
          <li>The visitor's country (from IP, which is not stored)</li>
          <li>Device type inferred from the User-Agent string</li>
        </ul>
        <CodeBlock title="Analytics collection endpoint (backend)" lang="http">
{`POST /analytics/collect
{
  "type": "pageview",
  "site_id": "...",
  "url": "/contact",
  "session_id": "hashed-id",
  "device": "mobile"
}`}
        </CodeBlock>
        <Callout type="info">
          No cookies are set. No personal data (name, email, IP address) is stored. Analytics comply with POPIA and GDPR principles by design.
        </Callout>
      </DocSection>

      <DocSection title="Custom Events" id="events">
        <p>
          In addition to automatic page views, you can track custom events (button clicks, purchases, etc.) by sending events to the analytics endpoint from your site's JavaScript.
        </p>
        <CodeBlock title="Custom event from your site HTML" lang="javascript">
{`// Track a button click
fetch('https://api.webcrft.com/analytics/collect', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    type: 'event',
    site_id: 'your-site-id',
    event: 'cta_click',
    url: window.location.pathname,
  })
})`}
        </CodeBlock>
        <p>
          Custom events appear in the <strong className="text-slate-200">Events</strong> section of the analytics dashboard.
        </p>
      </DocSection>

      <DocSection title="Analytics & SEO" id="seo">
        <p>
          Analytics help you understand how your SEO efforts are performing. Watch these signals after publishing or making SEO changes:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li><strong className="text-slate-200">Organic traffic growth</strong> — an increase in sessions over weeks indicates improving search visibility</li>
          <li><strong className="text-slate-200">Top pages</strong> — which pages attract the most visitors; these deserve the most SEO attention</li>
          <li><strong className="text-slate-200">Device breakdown</strong> — if most visitors are on mobile, prioritise mobile-first design and performance</li>
          <li><strong className="text-slate-200">Location data</strong> — understand your audience's geography to tailor local SEO</li>
        </ul>
      </DocSection>

      <DocNav
        prev={{ href: '/docs/seo', label: 'SEO & Site Files' }}
        next={{ href: '/docs/team', label: 'Team & Organisations' }}
      />
    </DocsLayout>
  )
}
