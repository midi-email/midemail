import DocsLayout, {
  DocHeading,
  DocSection,
  DocSection3,
  Callout,
  ImagePlaceholder,
  ToolCard,
  CodeBlock,
  DocNav,
} from '../../layouts/docs-layout'

const tools = [
  {
    name: 'list_sites',
    description: 'Lists all sites in your organisation with their status, slug, and code size.',
  },
  {
    name: 'get_site_info',
    description: 'Returns detailed metadata for a specific site, including available file versions.',
    args: [{ name: 'site_id', desc: 'Optional — defaults to current site' }],
  },
  {
    name: 'create_site',
    description: 'Creates a new site with a name, slug, optional description, and starter HTML.',
    args: [
      { name: 'name', desc: 'Site display name (required)' },
      { name: 'slug', desc: 'URL slug (auto-generated if omitted)' },
      { name: 'description', desc: 'Short site description' },
      { name: 'code', desc: 'Initial HTML (uses starter template if omitted)' },
    ],
  },
  {
    name: 'update_site',
    description: 'Updates a site\'s name, slug, description, or status (draft / published).',
    args: [
      { name: 'name', desc: 'New display name' },
      { name: 'slug', desc: 'New URL slug' },
      { name: 'status', desc: '"draft" or "published"' },
    ],
  },
  {
    name: 'read_code',
    description: 'Reads the active code for a site file. Supports line ranges for large files.',
    args: [
      { name: 'type', desc: '"site", "robots", or "sitemap"' },
      { name: 'start_line', desc: 'First line to read (default: 1)' },
      { name: 'end_line', desc: 'Last line to read' },
    ],
  },
  {
    name: 'create_code',
    description: 'Writes a completely new version of a file (site HTML, robots.txt, or sitemap.xml).',
    args: [
      { name: 'type', desc: '"site", "robots", or "sitemap"' },
      { name: 'code', desc: 'Full file content (required)' },
    ],
  },
  {
    name: 'edit_code',
    description: 'Performs a precise find-and-replace in the active code. The preferred way to make targeted edits without rewriting the whole file.',
    args: [
      { name: 'old_string', desc: 'Exact text to find (must be unique)' },
      { name: 'new_string', desc: 'Replacement text' },
      { name: 'replace_all', desc: 'Replace every occurrence (default: false)' },
    ],
  },
  {
    name: 'insert_code',
    description: 'Inserts lines of code at a specific line number without overwriting existing code.',
    args: [
      { name: 'line', desc: 'Line number to insert before' },
      { name: 'code', desc: 'Code to insert' },
    ],
  },
  {
    name: 'search_code',
    description: 'Searches the site code using a regex pattern and returns matching lines with context.',
    args: [
      { name: 'pattern', desc: 'Regex or plain-text search term' },
      { name: 'context_lines', desc: 'Lines of context around each match (default: 2)' },
    ],
  },
  {
    name: 'list_media',
    description: 'Lists all media files in your organisation with their CDN URLs and MIME types.',
    args: [
      { name: 'search', desc: 'Filter by filename' },
      { name: 'mime_type', desc: 'Filter by type (e.g. "image/png")' },
    ],
  },
  {
    name: 'save_to_media',
    description: 'Saves an image URL to your media library so it can be referenced in site code.',
    args: [
      { name: 'url', desc: 'Public image URL (required)' },
      { name: 'filename', desc: 'Override the filename' },
    ],
  },
  {
    name: 'delete_site',
    description: 'Permanently deletes a site and all its data. Requires explicit confirmation.',
    args: [{ name: 'confirm', desc: 'Must be true to proceed' }],
  },
  {
    name: 'delete_media',
    description: 'Permanently deletes a media file. Requires explicit confirmation.',
    args: [
      { name: 'filename', desc: 'Filename to delete' },
      { name: 'confirm', desc: 'Must be true to proceed' },
    ],
  },
]

export default function ChatDocs() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Core Feature"
        title="The AI Chat"
        description="The chat is the heart of WebCrft. Every action — from creating a site to tweaking a button colour — can be done through a simple conversation."
      />

      <DocSection title="Overview" id="overview">
        <p>
          WebCrft uses <strong className="text-slate-200">Google Gemini 2.0 Flash</strong> with function-calling to give the AI direct control over your sites. When you type a message, the AI interprets your intent and calls the right tools automatically — you never have to know which tool is being used.
        </p>
        <p>
          Chat is available in two places:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li><strong className="text-slate-200">Dashboard chat</strong> — works across all your sites. Great for creating new sites, checking status, or comparing content.</li>
          <li><strong className="text-slate-200">Site editor chat drawer</strong> — scoped to the current site. The AI always knows which site you are editing.</li>
        </ul>
        <ImagePlaceholder label="Screenshot: Chat drawer open in the site editor" />
      </DocSection>

      <DocSection title="What You Can Do With Chat" id="capabilities">
        <DocSection3 title="Create a site from scratch">
          <p>
            Describe your business, industry, style preferences, and required sections. The AI writes a complete, styled website in seconds.
          </p>
          <CodeBlock title="Example prompt">
{`"Create a modern website for a Cape Town-based 
 personal trainer. Include a hero with a strong CTA, 
 a services section, testimonials, and a contact form. 
 Use a dark theme with orange accents."`}
          </CodeBlock>
        </DocSection3>

        <DocSection3 title="Make targeted edits">
          <p>
            Change any element without rewriting the page. The AI uses <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">edit_code</code> internally for precise, surgical changes.
          </p>
          <CodeBlock title="Example prompts">
{`"Change the hero headline to 'Train Smarter. Live Better.'"
"Make all the buttons rounded with a shadow"
"Move the testimonials section above the pricing"`}
          </CodeBlock>
        </DocSection3>

        <DocSection3 title="Use your media library">
          <p>
            Upload images to the media library and reference them in conversation. The AI can look up your files and embed them directly into your site.
          </p>
          <CodeBlock title="Example prompt">
{`"Use the hero-image.jpg from my media library as 
 the background for the hero section"`}
          </CodeBlock>
        </DocSection3>

        <DocSection3 title="Manage multiple sites">
          <p>
            The AI knows about all sites in your organisation. You can ask it to list them, compare them, copy sections between them, or switch context mid-conversation.
          </p>
          <CodeBlock title="Example prompts">
{`"List all my sites"
"Copy the footer from my bakery site to my cafe site"
"What is the current status of my portfolio site?"`}
          </CodeBlock>
        </DocSection3>

        <DocSection3 title="Generate SEO files">
          <p>
            The AI can create and update your <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">robots.txt</code> and <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">sitemap.xml</code> — important for search engine visibility.
          </p>
          <CodeBlock title="Example prompts">
{`"Generate a sitemap.xml for this site"
"Update robots.txt to disallow /admin and allow all other pages"`}
          </CodeBlock>
        </DocSection3>
      </DocSection>

      <DocSection title="Multimodal: Images in Chat" id="multimodal">
        <p>
          You can upload images directly in the chat. The AI can:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>Analyse an image and describe what it shows</li>
          <li>Recreate a design from a screenshot or mockup</li>
          <li>Add the image to your media library and use it in your site</li>
          <li>Match a reference design you paste in</li>
        </ul>
        <ImagePlaceholder label="Screenshot: Image upload in the chat interface" aspect="4/3" />
        <Callout type="info">
          Maximum image size for chat uploads is <strong>10 MB</strong>. Supported formats: JPEG, PNG, WEBP, GIF.
        </Callout>
      </DocSection>

      <DocSection title="Conversation History" id="history">
        <p>
          Every chat conversation is saved and linked to your account. You can start a new conversation at any time, and past conversations remain accessible so you can review what changes were made to a site over time.
        </p>
        <p>
          Conversations are automatically titled based on what was discussed, so it is easy to find the session where you made a specific change.
        </p>
      </DocSection>

      <DocSection title="AI Tools Reference" id="tools">
        <p>
          Behind the scenes, the AI has access to the following tools. You never need to invoke these directly — they are called automatically — but understanding them helps you write better prompts.
        </p>
        <div className="mt-4 space-y-2">
          {tools.map((t) => (
            <ToolCard key={t.name} name={t.name} description={t.description} args={t.args} />
          ))}
        </div>
      </DocSection>

      <DocSection title="Tips for Better Prompts" id="tips">
        <ul className="space-y-3">
          {[
            { tip: 'Be specific about style', detail: 'Mention colours, fonts, tone (professional, playful, minimal), and layout preferences.' },
            { tip: 'Reference sections by name', detail: 'Say "the hero section", "the pricing table", or "the footer" rather than "the top part".' },
            { tip: 'Give context about your business', detail: 'The AI tailors copy and design much better when it knows your industry, audience, and goals.' },
            { tip: 'Iterate in small steps', detail: 'Making one change at a time gives the AI the most accurate context and produces the best results.' },
            { tip: 'Use your media by filename', detail: 'Say "use team-photo.jpg from my media library" and the AI will find and embed it correctly.' },
          ].map(({ tip, detail }) => (
            <li key={tip} className="flex gap-3">
              <span className="text-blue-500 shrink-0 mt-0.5">✦</span>
              <span className="text-sm text-slate-300">
                <strong className="text-white">{tip}.</strong> {detail}
              </span>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocNav
        prev={{ href: '/docs/getting-started', label: 'Quick Start' }}
        next={{ href: '/docs/sites', label: 'Managing Sites' }}
      />
    </DocsLayout>
  )
}
