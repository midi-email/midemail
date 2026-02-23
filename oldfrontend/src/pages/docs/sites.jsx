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

export default function SitesDocs() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Core Feature"
        title="Managing Sites"
        description="Create, edit, preview, and publish websites from the Sites dashboard and the built-in site editor."
      />

      <DocSection title="The Sites Dashboard" id="overview">
        <p>
          The <strong className="text-slate-200">Sites</strong> page lists every website in your organisation. For each site you can see its name, URL slug, publish status, and a quick action to open the editor.
        </p>
        <ImagePlaceholder label="Screenshot: Sites list page — grid and list views" />
        <p>
          Sites can be in one of two states:
        </p>
        <div className="grid gap-3 sm:grid-cols-2 mt-3">
          {[
            { label: 'Draft', color: 'text-amber-400 bg-amber-950/30 border-amber-500/20', desc: 'The site exists but is not publicly accessible. Changes are safe to make without affecting a live audience.' },
            { label: 'Published', color: 'text-emerald-400 bg-emerald-950/30 border-emerald-500/20', desc: 'The site is live and publicly accessible on its domain. All visitors see the currently published version.' },
          ].map(({ label, color, desc }) => (
            <div key={label} className={`rounded-xl border p-4 ${color}`}>
              <span className={`inline-block rounded-full px-2 py-0.5 text-xs font-semibold border mb-2 ${color}`}>{label}</span>
              <p className="text-xs text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </DocSection>

      <DocSection title="Creating a Site" id="create">
        <DocSection3 title="Via AI Chat (recommended)">
          <p>
            Open the chat on the dashboard and describe what you want. The AI will call <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">create_site</code> and generate a complete HTML page.
          </p>
          <CodeBlock title="Example">
{`"Build a website for my dental practice in Johannesburg.
 Include a services section, an about page, patient 
 testimonials, and an appointment booking CTA."`}
          </CodeBlock>
        </DocSection3>
        <DocSection3 title="Via the New Site button">
          <p>
            Click <strong className="text-slate-200">New Site</strong> on the Sites page. Enter a name — the AI creates a blank starter page with your chosen name and a clean default layout. You can then open the editor and use the chat to build it out.
          </p>
        </DocSection3>
      </DocSection>

      <DocSection title="The Site Editor" id="editor">
        <p>
          The site editor is where you spend most of your time. It is a three-panel workspace:
        </p>
        <ImagePlaceholder label="Screenshot: Site editor — code panel, preview panel, chat drawer" aspect="16/8" />
        <div className="space-y-4 mt-2">
          {[
            { title: 'Code Panel', desc: 'A full-featured HTML editor powered by CodeMirror. Supports syntax highlighting, auto-indent, and bracket matching. You can edit the HTML directly here, or leave everything to the AI.' },
            { title: 'Preview Panel', desc: 'A live iframe preview of your site. Switch between desktop (full width), tablet (768 px), and mobile (375 px) views to check your responsive design.' },
            { title: 'Chat Drawer', desc: 'The AI chat, scoped to this site. Everything you type is in the context of the current site, so you never need to say which site you mean.' },
          ].map(({ title, desc }) => (
            <div key={title} className="flex gap-3">
              <span className="text-blue-500 shrink-0 mt-0.5">▸</span>
              <p className="text-sm text-slate-300">
                <strong className="text-white">{title}.</strong> {desc}
              </p>
            </div>
          ))}
        </div>
      </DocSection>

      <DocSection title="Editing Code Directly" id="code">
        <p>
          For advanced users or quick fixes, you can edit the HTML directly in the code panel. WebCrft sites are standard HTML pages using:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li><strong className="text-slate-200">Tailwind CSS</strong> (via CDN) — utility-first styling</li>
          <li><strong className="text-slate-200">Alpine.js</strong> (via CDN) — lightweight interactivity</li>
          <li>No build step required — what you write is what gets served</li>
        </ul>
        <Callout type="warning">
          If you edit the code directly and also ask the AI to make changes in the same session, the AI will read your latest code first. It always works with the most current version.
        </Callout>
      </DocSection>

      <DocSection title="Site Files" id="files">
        <p>
          Each site has three versioned file types:
        </p>
        <div className="space-y-3 mt-2">
          {[
            { type: 'site', desc: 'The main HTML file served to visitors. This is what your site looks like.' },
            { type: 'robots', desc: 'The robots.txt file that controls how search engines crawl your site.' },
            { type: 'sitemap', desc: 'The sitemap.xml file that helps search engines index all your pages.' },
          ].map(({ type, desc }) => (
            <div key={type} className="flex gap-3 rounded-xl border border-white/[0.08] bg-slate-900/50 p-3.5">
              <code className="text-xs bg-slate-800 text-slate-300 border border-white/[0.07] rounded px-2 py-0.5 self-start shrink-0 font-mono">{type}</code>
              <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
        <p className="mt-3">
          Ask the AI to create or update any of these: "Generate a sitemap for this site" or "Update the robots.txt to disallow /private". See the <Link to="/docs/seo" className="text-blue-400 hover:text-white underline">SEO & Site Files</Link> guide for more.
        </p>
      </DocSection>

      <DocSection title="Version History" id="versions">
        <p>
          Every change creates a new version in the database. If the AI makes an edit you do not like, you can ask it to revert: "Undo the last change" or "Go back to how the hero section looked before".
        </p>
        <Callout type="tip">
          For major redesigns, describe the current state as context first: "The current site has a light theme. Now switch everything to dark mode with blue accents."
        </Callout>
      </DocSection>

      <DocSection title="Publishing a Site" id="publish">
        <p>
          To make your site publicly accessible, set its status to <strong className="text-slate-200">published</strong>. You can do this from the editor toolbar or by asking the AI:
        </p>
        <CodeBlock title="Publish via chat">
{`"Publish this site"
 → AI calls update_site({ status: "published" })`}
        </CodeBlock>
        <p>
          Once published, your site is live on its WebCrft subdomain (<code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">slug.webcrft.com</code>). To use your own domain, see the <Link to="/docs/domains" className="text-blue-400 hover:text-white underline">Domains guide</Link>.
        </p>
      </DocSection>

      <DocSection title="Deleting a Site" id="delete">
        <p>
          Sites can be deleted through the chat or the settings page. The AI requires explicit confirmation before deleting:
        </p>
        <CodeBlock title="Delete via chat">
{`You: "Delete this site"
AI:  "Are you sure? This will permanently delete all 
      code versions and chat history for 
      'my-site'. Reply with confirm=true to proceed."
You: "Yes, go ahead"
AI:  Calls delete_site({ confirm: true })`}
        </CodeBlock>
        <Callout type="warning">
          Site deletion is permanent and cannot be undone. All code versions and conversation history associated with the site will be removed.
        </Callout>
      </DocSection>

      <DocNav
        prev={{ href: '/docs/chat', label: 'The AI Chat' }}
        next={{ href: '/docs/media', label: 'Files & Storage' }}
      />
    </DocsLayout>
  )
}
