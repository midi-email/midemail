import DocsLayout, {
  DocHeading,
  DocSection,
  DocSection3,
  Callout,
  ImagePlaceholder,
  CodeBlock,
  DocNav,
} from '../../layouts/docs-layout'

export default function MediaDocs() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Core Feature"
        title="Files & Storage"
        description="Upload, manage, and serve files across your sites. Public files are delivered via CDN for fast access, while private files are stored securely with signed URL access."
      />

      <DocSection title="Overview" id="overview">
        <p>
          The <strong className="text-slate-200">file storage system</strong> is a unified asset store for your entire organisation. Files can be <strong className="text-slate-200">public</strong> (served instantly via CDN) or <strong className="text-slate-200">private</strong> (stored securely with time-limited signed URLs).
        </p>
        <p>
          Public files are stored on BunnyCDN for fast, global delivery. Private files are stored on Google Cloud Storage with access controlled through signed URLs that expire after one hour.
        </p>
        <ImagePlaceholder label="Screenshot: Files page — grid view with public/private tabs" />
      </DocSection>

      <DocSection title="Public vs. Private Files" id="visibility">
        <DocSection3 title="Public files">
          <p>
            Public files are served via a global CDN with a permanent URL. They are ideal for site assets like images, stylesheets, and fonts. Once uploaded, a public file's URL never changes.
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
            <li>Served via BunnyCDN with global edge caching</li>
            <li>Permanent, publicly accessible URL</li>
            <li>Best for: images, CSS, JS, fonts, downloadable content</li>
          </ul>
        </DocSection3>
        <DocSection3 title="Private files">
          <p>
            Private files are stored on Google Cloud Storage and accessed through time-limited signed URLs. They are ideal for sensitive documents, backups, and draft assets.
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
            <li>Stored securely on Google Cloud Storage</li>
            <li>Accessed via signed URLs (1-hour expiry)</li>
            <li>Best for: backups, contracts, invoices, draft assets</li>
            <li>Can be published to CDN when ready to go public</li>
          </ul>
        </DocSection3>
      </DocSection>

      <DocSection title="Uploading Files" id="upload">
        <DocSection3 title="From the Files page">
          <p>
            Go to a site in your dashboard and open the <strong className="text-slate-200">Files</strong> tab. Select the <strong className="text-slate-200">Public</strong> or <strong className="text-slate-200">Private</strong> tab, then click Upload or drag and drop files.
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
            <li>Supported formats: images, videos, PDFs, CSS, JavaScript, fonts</li>
            <li>Maximum file size: <strong className="text-slate-200">20 MB</strong> per file</li>
            <li>Files are uploaded to the currently selected visibility tab</li>
          </ul>
          <ImagePlaceholder label="Screenshot: Upload dialog with public/private toggle" aspect="4/3" />
        </DocSection3>
        <DocSection3 title="From the Chat">
          <p>
            You can also upload images directly in the chat interface. When you attach an image to a chat message, you can ask the AI to save it to your files:
          </p>
          <CodeBlock title="Example prompt">
{`"Save this image as 'team-photo.jpg' 
 and use it in the About section"`}
          </CodeBlock>
          <p>
            The AI will save the file and then edit your site code to embed it.
          </p>
        </DocSection3>
      </DocSection>

      <DocSection title="Using Files in Your Sites" id="using">
        <p>
          Once a file is uploaded as public, the AI can use it by referencing the filename. You do not need to copy and paste URLs — just describe what you want.
        </p>
        <CodeBlock title="Example prompts">
{`"Use hero-bg.jpg as the background image of the hero section"
"Add a logo in the header using webcraft-logo.png"
"Create a gallery section with all my uploaded images"
"List all my files"`}
        </CodeBlock>
        <p>
          The AI uses the <code className="text-xs text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded">list_media</code> tool to find your files and their CDN URLs, then embeds them directly into your site's HTML.
        </p>
        <ImagePlaceholder label="Screenshot: AI embedding an uploaded image into site code" />
      </DocSection>

      <DocSection title="CDN URLs" id="cdn">
        <p>
          Every public file gets a permanent, globally cached CDN URL in the format:
        </p>
        <CodeBlock lang="text">
{`https://[cdn-domain]/[organisation-id]/[filename]`}
        </CodeBlock>
        <p>
          These URLs are safe to embed directly in your HTML. They are cached globally for fast delivery and do not expire as long as the file exists.
        </p>
        <Callout type="info">
          Private files do not have permanent URLs. Instead, you generate a signed URL from the Files page or via the API. Signed URLs expire after 1 hour and must be regenerated.
        </Callout>
      </DocSection>

      <DocSection title="Publishing Private Files" id="publish">
        <p>
          When a private file is ready to be made public, you can publish it directly from the Files page. Publishing copies the file to the CDN, gives it a permanent public URL, and removes the private copy.
        </p>
        <Callout type="info">
          Publishing is one-way. Once a file is public, it cannot be made private again. If you need to remove public access, delete the file.
        </Callout>
      </DocSection>

      <DocSection title="Managing Files" id="manage">
        <DocSection3 title="Via the Files UI">
          <p>
            From the files page you can:
          </p>
          <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
            <li>Switch between public and private file views</li>
            <li>View files as a grid or list</li>
            <li>Copy CDN URLs (public) or signed URLs (private)</li>
            <li>Edit alt text for images</li>
            <li>Publish private files to the CDN</li>
            <li>Delete files individually</li>
          </ul>
        </DocSection3>
        <DocSection3 title="Via Chat">
          <p>
            Ask the AI to manage your files:
          </p>
          <CodeBlock title="Example prompts">
{`"List all images in my files"
"Delete the file old-logo.png"
"Find all PNG files"`}
          </CodeBlock>
          <p>
            Like site deletion, the AI requires confirmation before deleting files.
          </p>
        </DocSection3>
      </DocSection>

      <DocSection title="Best Practices" id="tips">
        <ul className="space-y-3">
          {[
            { tip: 'Use descriptive filenames', detail: 'Names like "hero-background.jpg" and "team-photo-john.webp" make it much easier for the AI to find and place the right image.' },
            { tip: 'Prefer WEBP format for images', detail: 'WEBP files are 25–35% smaller than JPEG at equivalent quality. This improves your site\'s load time and Core Web Vitals scores.' },
            { tip: 'Use private for drafts', detail: 'Upload work-in-progress assets as private, then publish them to CDN when they\'re finalized. This keeps your public file list clean.' },
            { tip: 'Optimise before uploading', detail: 'Compress images before uploading. Large images slow down your site and can negatively impact SEO rankings.' },
          ].map(({ tip, detail }) => (
            <li key={tip} className="flex gap-3">
              <span className="text-blue-500 shrink-0 mt-0.5">✦</span>
              <p className="text-sm text-slate-300">
                <strong className="text-white">{tip}.</strong> {detail}
              </p>
            </li>
          ))}
        </ul>
      </DocSection>

      <DocNav
        prev={{ href: '/docs/sites', label: 'Managing Sites' }}
        next={{ href: '/docs/domains', label: 'Setting Up a Domain' }}
      />
    </DocsLayout>
  )
}
