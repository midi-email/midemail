import { Link } from 'react-router-dom'
import DocsLayout, {
  DocHeading,
  DocSection,
  DocSection3,
  Callout,
  ImagePlaceholder,
  StepList,
  DocNav,
} from '../../layouts/docs-layout'

export default function GettingStarted() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Getting Started"
        title="Quick Start"
        description="From zero to a live website in minutes. This guide walks you through signing up, creating your organisation, and launching your first AI-built site."
      />

      <DocSection title="1. Create Your Account" id="sign-up">
        <p>
          Head to <Link to="/sign-up" className="text-blue-400 hover:text-white underline">webcrft.com/sign-up</Link> and create a free account. All you need is an email address and a password.
        </p>
        <StepList
          steps={[
            { title: 'Enter your email address', desc: 'Use a real email — you may need to verify it.' },
            { title: 'Choose a secure password', desc: 'At least 8 characters.' },
            { title: 'Click "Create account"', desc: 'You will be redirected to create your first organisation.' },
          ]}
        />
        <ImagePlaceholder label="Screenshot: Sign-up page" />
        <Callout type="info">
          Already have an account? <Link to="/sign-in" className="underline text-blue-300 hover:text-white">Sign in</Link> and you will land directly on your dashboard.
        </Callout>
      </DocSection>

      <DocSection title="2. Create Your Organisation" id="create-org">
        <p>
          WebCrft is built around <strong className="text-slate-200">organisations</strong>. Every site, media file, team member, and billing plan belongs to an organisation. When you sign up for the first time, you are prompted to create one.
        </p>
        <StepList
          steps={[
            { title: 'Choose an organisation name', desc: 'This is usually your business or brand name. You can change it later.' },
            { title: 'Click "Create organisation"', desc: 'This creates your workspace and takes you to the dashboard.' },
          ]}
        />
        <ImagePlaceholder label="Screenshot: Create organisation screen" />
        <Callout type="tip">
          You can invite team members to your organisation later. They will get access to all your sites, media, and settings. See the <Link to="/docs/team" className="underline text-emerald-300 hover:text-white">Team & Organisations</Link> guide.
        </Callout>
      </DocSection>

      <DocSection title="3. Your Dashboard" id="dashboard">
        <p>
          After creating your organisation, you land on the <strong className="text-slate-200">dashboard</strong>. This is your command centre. From here you can:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>Chat with the AI to create or manage sites</li>
          <li>See all your existing sites at a glance</li>
          <li>Jump into the site editor for any site</li>
          <li>View recent activity and stats</li>
        </ul>
        <ImagePlaceholder label="Screenshot: Main dashboard with AI chat panel" />
      </DocSection>

      <DocSection title="4. Create Your First Site" id="create-site">
        <p>
          The fastest way to create a site is through the <strong className="text-slate-200">AI chat</strong> on the dashboard or inside the site editor. The AI will build a complete, styled website from your description.
        </p>
        <DocSection3 title="Option A — Chat on the Dashboard">
          <p>
            Open the chat panel on the dashboard and type something like:
          </p>
          <div className="rounded-xl border border-white/[0.08] bg-slate-900/60 px-4 py-3 my-3 text-sm italic text-slate-300">
            "Create a website for my Cape Town photography business. Include a hero section, a portfolio gallery, a pricing section, and a contact form."
          </div>
          <p>
            The AI will create the site, write all the HTML, and give you a live preview link immediately.
          </p>
        </DocSection3>
        <DocSection3 title="Option B — Sites Page">
          <p>
            Navigate to <strong className="text-slate-200">Sites</strong> in the sidebar, then click <strong className="text-slate-200">New Site</strong>. Enter a name and the AI creates a starter template you can edit.
          </p>
        </DocSection3>
        <ImagePlaceholder label="Screenshot: AI chat creating a new site" />
      </DocSection>

      <DocSection title="5. Preview & Edit" id="preview">
        <p>
          After the AI creates your site, open the <strong className="text-slate-200">site editor</strong>. You will see a split view with:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>The live site preview (desktop, tablet, and mobile views)</li>
          <li>The code editor — raw HTML you can edit directly</li>
          <li>The AI chat drawer — available on every site page</li>
        </ul>
        <p>
          Use the chat to make changes: "Make the button blue", "Add a testimonials section", "Change the font to Inter". Each change is applied immediately and shown in the preview.
        </p>
        <ImagePlaceholder label="Screenshot: Site editor — code + preview + chat" aspect="16/8" />
      </DocSection>

      <DocSection title="6. Set Up a Custom Domain" id="domain">
        <p>
          By default, your site is accessible on a <strong className="text-slate-200">free WebCrft subdomain</strong> (e.g. <code className="text-slate-300 bg-slate-800 px-1.5 py-0.5 rounded text-xs">your-site.webcrft.com</code>). To connect your own domain, upgrade to the Pro plan and follow the <Link to="/docs/domains" className="text-blue-400 hover:text-white underline">domain setup guide</Link>.
        </p>
      </DocSection>

      <DocSection title="7. Publish" id="publish">
        <p>
          When your site is ready, publish it directly from the editor or via chat:
        </p>
        <div className="rounded-xl border border-white/[0.08] bg-slate-900/60 px-4 py-3 my-3 text-sm italic text-slate-300">
          "Publish this site"
        </div>
        <p>
          The AI will set the site status to <strong className="text-slate-200">published</strong> and your site goes live on its domain instantly. No build step. No deployment pipeline.
        </p>
        <Callout type="tip">
          Once published, any further changes you make are saved as drafts until you publish again. This gives you a safe workflow: edit, preview, then publish.
        </Callout>
      </DocSection>

      <DocNav
        prev={{ href: '/docs', label: 'Introduction' }}
        next={{ href: '/docs/chat', label: 'The AI Chat' }}
      />
    </DocsLayout>
  )
}
