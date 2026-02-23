import { Link } from 'react-router-dom'
import {
  Sparkles, MessageSquare, Globe, ImageIcon, BarChart2,
  FileSearch, Users, CreditCard, ArrowRight, Rocket, Layers,
  BookOpen, Zap,
} from 'lucide-react'
import DocsLayout, { DocNav } from '../../layouts/docs-layout'

const popularGuides = [
  {
    icon: Rocket,
    title: 'Quick Start',
    desc: 'Sign up, create your organisation, and launch your first site in under 5 minutes.',
    href: '/docs/getting-started',
    gradient: 'from-violet-500/20 via-violet-500/5 to-transparent',
    border: 'border-violet-500/15 hover:border-violet-500/30',
    iconBg: 'bg-violet-500/15',
    iconColor: 'text-violet-400',
  },
  {
    icon: MessageSquare,
    title: 'The AI Chat',
    desc: 'Learn how to build and edit websites entirely through conversation.',
    href: '/docs/chat',
    gradient: 'from-blue-500/20 via-blue-500/5 to-transparent',
    border: 'border-blue-500/15 hover:border-blue-500/30',
    iconBg: 'bg-blue-500/15',
    iconColor: 'text-blue-400',
  },
  {
    icon: Globe,
    title: 'Custom Domains',
    desc: 'Connect your own domain and configure DNS with one click.',
    href: '/docs/domains',
    gradient: 'from-cyan-500/20 via-cyan-500/5 to-transparent',
    border: 'border-cyan-500/15 hover:border-cyan-500/30',
    iconBg: 'bg-cyan-500/15',
    iconColor: 'text-cyan-400',
  },
]

const docSections = [
  {
    label: 'Core Features',
    icon: Zap,
    items: [
      { icon: MessageSquare, title: 'The AI Chat', desc: 'Build sites through conversation with the AI.', href: '/docs/chat', color: 'text-blue-400', bg: 'bg-blue-500/10' },
      { icon: Layers, title: 'Managing Sites', desc: 'Create, preview, publish and manage websites.', href: '/docs/sites', color: 'text-cyan-400', bg: 'bg-cyan-500/10' },
      { icon: ImageIcon, title: 'Files & Storage', desc: 'Upload files with CDN delivery and signed URLs.', href: '/docs/media', color: 'text-amber-400', bg: 'bg-amber-500/10' },
    ],
  },
  {
    label: 'Advanced',
    icon: BookOpen,
    items: [
      { icon: FileSearch, title: 'SEO & Site Files', desc: 'Robots.txt, sitemaps and meta tags.', href: '/docs/seo', color: 'text-rose-400', bg: 'bg-rose-500/10' },
      { icon: BarChart2, title: 'Analytics', desc: 'Track visitors, page views and devices.', href: '/docs/analytics', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
      { icon: Users, title: 'Team & Organisations', desc: 'Invite members and assign roles.', href: '/docs/team', color: 'text-sky-400', bg: 'bg-sky-500/10' },
      { icon: CreditCard, title: 'Billing & Plans', desc: 'Pricing, subscriptions and payments.', href: '/docs/billing', color: 'text-orange-400', bg: 'bg-orange-500/10' },
    ],
  },
]

const examplePrompts = [
  'Create a site for my plumbing business with a services section and a contact form',
  'Make the header background dark blue and increase the font size',
  'Add a gallery section using the images I uploaded',
  'Generate a sitemap.xml for this site',
]

export default function DocsIndex() {
  return (
    <DocsLayout>
      {/* Welcome header */}
      <div className="relative mb-10">
        <div className="absolute -top-16 -left-16 w-72 h-72 bg-blue-600/[0.05] rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -top-8 right-0 w-48 h-48 bg-indigo-600/[0.04] rounded-full blur-3xl pointer-events-none" />
        <span className="relative inline-flex items-center gap-1.5 rounded-full border border-blue-500/20 bg-blue-500/10 px-3 py-1 text-[11px] font-semibold text-blue-400 tracking-wide uppercase mb-5">
          <BookOpen className="h-3 w-3" />
          Documentation
        </span>
        <h1 className="relative text-3xl sm:text-4xl font-bold text-white mb-3 tracking-tight leading-tight">
          Welcome to WebCrft Docs
        </h1>
        <p className="relative text-base sm:text-lg text-slate-400 leading-relaxed max-w-2xl">
          Everything you need to build, publish, and grow websites using the power of AI. All you need is a conversation.
        </p>
      </div>

      {/* What is WebCrft */}
      <div className="mb-10 rounded-xl border border-white/[0.06] bg-white/[0.02] p-5 sm:p-6">
        <h2 className="text-lg font-semibold text-white mb-3">What is WebCrft?</h2>
        <div className="text-sm text-slate-400 leading-relaxed space-y-2.5">
          <p>
            WebCrft is an AI-powered website builder where <strong className="text-slate-200">everything starts with a conversation</strong>. Describe what you want and the AI builds it for you using clean HTML, Tailwind CSS and Alpine.js.
          </p>
          <p>
            No dragging, no code from scratch — just chat. You can refine, iterate, and publish without ever leaving the conversation.
          </p>
        </div>
      </div>

      {/* Example prompts */}
      <div className="mb-12">
        <h2 className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-4">Try saying something like...</h2>
        <div className="grid gap-2">
          {examplePrompts.map((q) => (
            <div key={q} className="flex items-start gap-3 rounded-lg bg-slate-900/50 border border-white/[0.05] px-4 py-2.5 text-sm">
              <span className="text-blue-500 mt-0.5 shrink-0 text-xs font-bold">&rsaquo;</span>
              <span className="italic text-slate-300">{q}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Popular guides */}
      <div className="mb-12">
        <div className="flex items-center gap-2 mb-5">
          <Sparkles className="h-4 w-4 text-blue-400" />
          <h2 className="text-sm font-semibold text-slate-300 uppercase tracking-wider">Popular guides</h2>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {popularGuides.map(({ icon: Icon, title, desc, href, gradient, border, iconBg, iconColor }) => (
            <Link
              key={href}
              to={href}
              className={`group relative rounded-xl border ${border} bg-gradient-to-br ${gradient} p-5 transition-all duration-200 hover:shadow-lg`}
            >
              <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center mb-3`}>
                <Icon className={`h-5 w-5 ${iconColor}`} />
              </div>
              <h3 className="text-sm font-semibold text-white mb-1.5 group-hover:text-blue-300 transition-colors">
                {title}
              </h3>
              <p className="text-xs text-slate-500 leading-relaxed mb-3">
                {desc}
              </p>
              <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 group-hover:text-blue-400 transition-colors">
                Read guide <ArrowRight className="h-3 w-3 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          ))}
        </div>
      </div>

      {/* Doc sections */}
      {docSections.map(({ label, icon: SectionIcon, items }) => (
        <div key={label} className="mb-10">
          <div className="flex items-center gap-2 mb-4">
            <SectionIcon className="h-4 w-4 text-slate-500" />
            <h2 className="text-sm font-semibold text-slate-400 uppercase tracking-wider">{label}</h2>
          </div>
          <div className="space-y-2">
            {items.map(({ icon: Icon, title, desc, href, color, bg }) => (
              <Link
                key={href}
                to={href}
                className="group flex items-center gap-4 rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-3.5 transition-all duration-150 hover:bg-white/[0.04] hover:border-white/[0.1]"
              >
                <div className={`w-9 h-9 rounded-lg ${bg} flex items-center justify-center shrink-0`}>
                  <Icon className={`h-4 w-4 ${color}`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-slate-200 group-hover:text-white transition-colors">{title}</p>
                  <p className="text-xs text-slate-500 mt-0.5">{desc}</p>
                </div>
                <ArrowRight className="h-4 w-4 text-slate-700 group-hover:text-slate-400 shrink-0 transition-colors" />
              </Link>
            ))}
          </div>
        </div>
      ))}

      {/* CTA */}
      <div className="mt-6 mb-4 rounded-xl border border-blue-500/15 bg-gradient-to-br from-blue-500/[0.06] to-indigo-500/[0.03] p-6 sm:p-8 text-center relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_60%_40%_at_50%_0%,rgba(59,130,246,0.08),transparent)] pointer-events-none" />
        <h3 className="relative text-xl font-bold text-white mb-2">Ready to start building?</h3>
        <p className="relative text-sm text-slate-400 mb-5 max-w-md mx-auto">
          Describe your website in a chat and watch the AI build it for you.
        </p>
        <div className="relative flex items-center justify-center gap-3 flex-wrap">
          <Link
            to="/sign-up"
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-blue-900/30 transition hover:bg-blue-500 active:scale-95"
          >
            <Sparkles className="h-3.5 w-3.5" />
            Get started free
          </Link>
        </div>
      </div>

      <DocNav next={{ href: '/docs/getting-started', label: 'Quick Start' }} />
    </DocsLayout>
  )
}
