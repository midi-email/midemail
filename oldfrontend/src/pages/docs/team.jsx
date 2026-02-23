import DocsLayout, {
  DocHeading,
  DocSection,
  DocSection3,
  Callout,
  ImagePlaceholder,
  StepList,
  DocNav,
} from '../../layouts/docs-layout'

export default function TeamDocs() {
  return (
    <DocsLayout>
      <DocHeading
        badge="Advanced"
        title="Team & Organisations"
        description="Collaborate with your team under a shared organisation. Every site, media file, and billing plan belongs to the organisation — not to individuals."
      />

      <DocSection title="How Organisations Work" id="overview">
        <p>
          WebCrft is built around the <strong className="text-slate-200">organisation</strong> as the primary unit of access. When you sign up, you create or join an organisation. Everything you do — creating sites, uploading media, managing billing — happens within that organisation's workspace.
        </p>
        <p>
          Team members share access to all sites and media in the organisation. This makes it easy to collaborate: a developer can handle code, a designer can manage media, and an admin can handle billing — all within the same workspace.
        </p>
        <ImagePlaceholder label="Screenshot: Members page showing team list and invite form" />
      </DocSection>

      <DocSection title="Inviting Team Members" id="invite">
        <p>
          To add someone to your organisation:
        </p>
        <StepList
          steps={[
            { title: 'Go to Members in the sidebar', desc: 'This page shows all current members of your organisation.' },
            { title: 'Click "Invite Member"', desc: 'Enter the email address of the person you want to invite.' },
            { title: 'They receive an invitation email', desc: 'The invited person clicks the link, creates an account (or signs in), and is added to your organisation.' },
          ]}
        />
        <Callout type="info">
          Invited members must create a WebCrft account using the email address the invitation was sent to.
        </Callout>
      </DocSection>

      <DocSection title="Roles & Permissions" id="roles">
        <p>
          Currently, all members of an organisation share the same level of access. There is no role hierarchy — every member can create and edit sites, manage media, and use the AI chat.
        </p>
        <Callout type="tip">
          Role-based access control (admin vs. member, read-only vs. editor) is on the roadmap. If this is important for your use case, reach out to our team.
        </Callout>
      </DocSection>

      <DocSection title="Organisation Settings" id="settings">
        <DocSection3 title="Changing the Organisation Name">
          <p>
            Go to <strong className="text-slate-200">Organisation Settings</strong> in the sidebar. You can update the organisation name at any time. This name appears in the dashboard and in billing communications.
          </p>
        </DocSection3>
        <DocSection3 title="Removing a Member">
          <p>
            Organisation owners can remove members from the Members page. Removed members immediately lose access to all sites, media, and settings.
          </p>
        </DocSection3>
        <ImagePlaceholder label="Screenshot: Organisation settings page" aspect="4/3" />
      </DocSection>

      <DocSection title="Multiple Organisations" id="multi-org">
        <p>
          A single user account can belong to multiple organisations. If you manage websites for multiple clients, you can create a separate organisation for each client and switch between them from the dashboard.
        </p>
        <p>
          Each organisation has its own:
        </p>
        <ul className="list-disc list-inside space-y-1.5 text-sm ml-1">
          <li>Sites and site data</li>
          <li>Media library</li>
          <li>Team members</li>
          <li>Billing plan and subscription</li>
          <li>Analytics data</li>
        </ul>
        <Callout type="tip">
          Agency users: create one organisation per client to keep their data completely separate. You can be a member of all of them from a single login.
        </Callout>
      </DocSection>

      <DocNav
        prev={{ href: '/docs/analytics', label: 'Analytics' }}
        next={{ href: '/docs/billing', label: 'Billing & Plans' }}
      />
    </DocsLayout>
  )
}
