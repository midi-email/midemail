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

export default function DomainsDocs() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Getting Started"
        title="Setting Up a Domain"
        description="Every WebCrft site gets a free subdomain out of the box. Connect your own custom domain to go fully branded."
      />

      <DocSection title="Your Free Subdomain" id="subdomain">
        <p>
          When you create a site, it is immediately accessible on a <strong className="text-slate-200">free WebCrft subdomain</strong>:
        </p>
        <CodeBlock lang="text">
{`https://your-site-slug.webcrft.com`}
        </CodeBlock>
        <p>
          This subdomain is active as soon as you publish the site. There is nothing to configure — it works automatically.
        </p>
        <Callout type="info">
          Free subdomains are great for development and testing. For a professional live site, connect your own domain.
        </Callout>
      </DocSection>

      <DocSection title="Custom Domains (Pro Plan)" id="custom">
        <p>
          Custom domain support is available on the <strong className="text-slate-200">Pro plan</strong>. Once you have upgraded, you can connect any domain or subdomain you own.
        </p>
        <ImagePlaceholder label="Screenshot: Domain settings page for a site" />
      </DocSection>

      <DocSection title="Connecting a Domain" id="connect">
        <DocSection3 title="Step 1: Open Site Settings">
          <p>
            In the site editor, go to <strong className="text-slate-200">Settings</strong>. Under the <strong className="text-slate-200">Domains</strong> section, click <strong className="text-slate-200">Add Domain</strong>.
          </p>
        </DocSection3>
        <DocSection3 title="Step 2: Enter Your Domain">
          <p>
            Type your domain exactly as you want it to appear (e.g. <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">www.yourbusiness.co.za</code> or <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">yourbusiness.co.za</code>).
          </p>
        </DocSection3>
        <DocSection3 title="Step 3: Update Your DNS Records">
          <p>
            Log in to your domain registrar (e.g. Afrihost, Hetzner, GoDaddy, Cloudflare) and add the following DNS records:
          </p>
          <div className="mt-3 rounded-xl border border-white/[0.08] overflow-hidden">
            <table className="w-full text-xs font-mono">
              <thead>
                <tr className="bg-slate-800 border-b border-white/[0.07]">
                  <th className="text-left px-4 py-2.5 text-slate-400 font-semibold">Type</th>
                  <th className="text-left px-4 py-2.5 text-slate-400 font-semibold">Name</th>
                  <th className="text-left px-4 py-2.5 text-slate-400 font-semibold">Value</th>
                  <th className="text-left px-4 py-2.5 text-slate-400 font-semibold">TTL</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/[0.05]">
                <tr className="bg-slate-900/50">
                  <td className="px-4 py-2.5 text-blue-300">CNAME</td>
                  <td className="px-4 py-2.5 text-slate-300">www</td>
                  <td className="px-4 py-2.5 text-slate-300">sites.webcrft.com</td>
                  <td className="px-4 py-2.5 text-slate-500">3600</td>
                </tr>
                <tr className="bg-slate-900/50">
                  <td className="px-4 py-2.5 text-blue-300">A</td>
                  <td className="px-4 py-2.5 text-slate-300">@</td>
                  <td className="px-4 py-2.5 text-slate-300">provided in dashboard</td>
                  <td className="px-4 py-2.5 text-slate-500">3600</td>
                </tr>
              </tbody>
            </table>
          </div>
          <p className="mt-3">
            DNS changes typically propagate within <strong className="text-slate-200">1–24 hours</strong>. WebCrft will detect when propagation is complete and activate your custom domain automatically.
          </p>
        </DocSection3>
        <DocSection3 title="Step 4: SSL Certificate">
          <p>
            WebCrft automatically provisions a free SSL certificate (via Let's Encrypt) for your custom domain. Once DNS propagates, your site will be accessible over <strong className="text-slate-200">HTTPS</strong> with no additional configuration.
          </p>
          <ImagePlaceholder label="Screenshot: Domain verified — green SSL status indicator" aspect="3/1" />
        </DocSection3>
      </DocSection>

      <DocSection title="Using Subdomains" id="subdomains">
        <p>
          You can connect multiple subdomains to different sites. For example:
        </p>
        <CodeBlock lang="text">
{`www.yourbusiness.co.za      → your main site
blog.yourbusiness.co.za     → your blog site
shop.yourbusiness.co.za     → your store site`}
        </CodeBlock>
        <p>
          Each subdomain connects to a separate WebCrft site. This is useful for managing a family of sites under one brand.
        </p>
      </DocSection>

      <DocSection title="Domain & SEO" id="seo">
        <p>
          A custom domain is important for <strong className="text-slate-200">SEO</strong>. Search engines rank branded domains more favourably than generic subdomains. Once you have your domain connected:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>Ask the AI to generate a <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">sitemap.xml</code> with your full domain URLs</li>
          <li>Submit your sitemap to <a href="https://search.google.com/search-console" target="_blank" rel="noopener noreferrer" className="text-blue-400 hover:text-white underline">Google Search Console</a></li>
          <li>Ask the AI to add canonical meta tags pointing to your custom domain</li>
        </ul>
        <p>
          See the <Link to="/docs/seo" className="text-blue-400 hover:text-white underline">SEO & Site Files</Link> guide for a full walkthrough.
        </p>
      </DocSection>

      <DocSection title="Removing a Domain" id="remove">
        <p>
          To remove a custom domain, go to <strong className="text-slate-200">Site Settings → Domains</strong> and click the remove button next to the domain. Your site will revert to its WebCrft subdomain immediately.
        </p>
        <Callout type="warning">
          If you remove a domain that is live, visitors using the old URL will stop being able to reach your site until they update bookmarks or you set up a redirect at your registrar.
        </Callout>
      </DocSection>

      <DocNav
        prev={{ href: '/docs/media', label: 'Files & Storage' }}
        next={{ href: '/docs/seo', label: 'SEO & Site Files' }}
      />
    </DocsLayout>
  )
}
