import { Link } from 'react-router-dom'
import DocsLayout, {
  DocHeading,
  DocSection,
  DocSection3,
  Callout,
  ImagePlaceholder,
  CodeBlock,
  DocNav,
} from '../../layouts/docs-layout'

export default function SeoDocs() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Advanced"
        title="SEO & Site Files"
        description="WebCrft gives you full control over the files that matter most to search engines — all manageable through the AI chat."
      />

      <DocSection title="Why SEO Matters" id="why">
        <p>
          SEO (Search Engine Optimisation) determines how discoverable your website is in Google, Bing, and other search engines. A well-optimised site can attract visitors organically without paid advertising.
        </p>
        <p>
          WebCrft makes SEO accessible to everyone. Ask the AI to write optimised page titles, meta descriptions, heading structures, and the supporting files search engines use to understand your site.
        </p>
      </DocSection>

      <DocSection title="Site File Types" id="files">
        <p>
          Each WebCrft site has three managed file types:
        </p>
        <div className="space-y-3 mt-2">
          {[
            { type: 'site', url: '/', desc: 'Your main HTML page. This is what visitors and search engines see.' },
            { type: 'robots', url: '/robots.txt', desc: 'Tells search engine crawlers which pages they can and cannot index.' },
            { type: 'sitemap', url: '/sitemap.xml', desc: 'Lists all your pages to help search engines discover and index them faster.' },
          ].map(({ type, url, desc }) => (
            <div key={type} className="rounded-xl border border-white/[0.08] bg-slate-900/50 p-4 flex gap-3">
              <div className="shrink-0">
                <code className="text-xs bg-slate-800 text-slate-300 border border-white/[0.07] rounded px-2 py-0.5 font-mono">{type}</code>
                <div className="text-xs text-slate-600 mt-1 font-mono">{url}</div>
              </div>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-3">
          All three are versioned and managed by the same AI toolset. The AI reads the current version before editing, so changes are always precise.
        </p>
      </DocSection>

      <DocSection title="On-Page SEO" id="on-page">
        <DocSection3 title="Page Title & Meta Description">
          <p>
            The page <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">{'<title>'}</code> and <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">meta description</code> are the most important on-page SEO elements. Ask the AI to write them:
          </p>
          <CodeBlock title="Example prompts">
{`"Set the page title to 'Cape Town Plumbing Services | Rapid Response 24/7'"
"Write an SEO meta description for my dental practice site"
"Add Open Graph tags so the site looks good when shared on social media"`}
          </CodeBlock>
          <p>
            The AI will edit the <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">{'<head>'}</code> section of your site HTML to include these tags correctly.
          </p>
        </DocSection3>

        <DocSection3 title="Heading Structure">
          <p>
            Search engines use heading tags (<code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">h1</code>–<code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">h6</code>) to understand your content hierarchy. Your page should have exactly one <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">h1</code> and a logical heading structure below it.
          </p>
          <CodeBlock title="Example prompt">
{`"Review the heading structure of this page and 
 make sure it follows SEO best practices"`}
          </CodeBlock>
        </DocSection3>

        <DocSection3 title="Image Alt Text">
          <p>
            Every image should have descriptive alt text for accessibility and image search indexing.
          </p>
          <CodeBlock title="Example prompt">
{`"Add descriptive alt text to all images on this page"`}
          </CodeBlock>
        </DocSection3>

        <DocSection3 title="Schema Markup">
          <p>
            Schema.org structured data helps search engines understand your content and can earn rich results (star ratings, FAQs, business hours) in search listings.
          </p>
          <CodeBlock title="Example prompt">
{`"Add LocalBusiness schema markup to this site.
 Business name: Rapid Plumbing, 
 City: Cape Town, 
 Phone: 021 555 1234"`}
          </CodeBlock>
        </DocSection3>

        <ImagePlaceholder label="Screenshot: AI editing meta tags in the site head" />
      </DocSection>

      <DocSection title="Robots.txt" id="robots">
        <p>
          The <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">robots.txt</code> file controls which pages search engine bots are allowed to crawl. A basic robots.txt that allows all crawlers:
        </p>
        <CodeBlock title="robots.txt (default)" lang="txt">
{`User-agent: *
Allow: /

Sitemap: https://your-site.webcrft.com/sitemap.xml`}
        </CodeBlock>
        <p>
          Ask the AI to generate or update yours:
        </p>
        <CodeBlock title="Example prompts">
{`"Generate a robots.txt that allows all bots and points to the sitemap"
"Block all bots from accessing /admin and /private"
"Update the sitemap URL in robots.txt to use my custom domain"`}
        </CodeBlock>
      </DocSection>

      <DocSection title="Sitemap.xml" id="sitemap">
        <p>
          A <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">sitemap.xml</code> lists all the pages on your site with their URLs and last-modified dates. This helps search engines discover and index your content faster, especially for new sites.
        </p>
        <CodeBlock title="Example sitemap.xml" lang="xml">
{`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>https://yourdomain.co.za/</loc>
    <lastmod>2026-01-01</lastmod>
    <changefreq>monthly</changefreq>
    <priority>1.0</priority>
  </url>
</urlset>`}
        </CodeBlock>
        <CodeBlock title="Example prompts">
{`"Generate a sitemap.xml for this site with my custom domain"
"Update the lastmod date in the sitemap to today"
"Add the /services and /contact pages to the sitemap"`}
        </CodeBlock>
        <Callout type="tip">
          After generating your sitemap, submit it to <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="underline text-emerald-300 hover:text-white">Google Search Console</a> and <a href="https://www.bing.com/webmasters" target="_blank" rel="noopener noreferrer" className="underline text-emerald-300 hover:text-white">Bing Webmaster Tools</a> to accelerate indexing.
        </Callout>
      </DocSection>

      <DocSection title="Page Speed & Core Web Vitals" id="performance">
        <p>
          Google uses page speed as a ranking factor through its <strong className="text-slate-200">Core Web Vitals</strong> metrics. WebCrft sites are already optimised by default:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>HTML is minimal and served directly — no JavaScript framework overhead for visitors</li>
          <li>Tailwind CSS is loaded from CDN with long-term caching</li>
          <li>Media files are served from a CDN with global edge caching</li>
          <li>No unnecessary third-party scripts unless you add them</li>
        </ul>
        <p>
          To further improve performance, ask the AI:
        </p>
        <CodeBlock title="Example prompts">
{`"Add lazy loading to all images on this page"
"Convert background images to use CSS for better performance"
"Remove any unused CSS or JavaScript from the head section"`}
        </CodeBlock>
      </DocSection>

      <DocSection title="SEO Checklist" id="checklist">
        <p>Before publishing, run through this checklist:</p>
        <div className="space-y-2 mt-3">
          {[
            'Unique, keyword-rich page title (50–60 characters)',
            'Compelling meta description (150–160 characters)',
            'One H1 tag with your primary keyword',
            'Logical H2/H3 subheadings',
            'Descriptive alt text on all images',
            'robots.txt file created and accessible',
            'sitemap.xml file created and linked from robots.txt',
            'Custom domain connected (Pro plan)',
            'HTTPS enabled (automatic once domain is connected)',
            'Sitemap submitted to Google Search Console',
          ].map((item) => (
            <div key={item} className="flex items-start gap-2.5 text-sm text-slate-400">
              <span className="text-slate-600 mt-0.5 shrink-0">□</span>
              {item}
            </div>
          ))}
        </div>
        <Callout type="tip">
          You can ask the AI to run through this checklist for your site: "Check the SEO setup of this site and tell me what's missing."
        </Callout>
      </DocSection>

      <DocNav
        prev={{ href: '/docs/domains', label: 'Setting Up a Domain' }}
        next={{ href: '/docs/analytics', label: 'Analytics' }}
      />
    </DocsLayout>
  )
}
