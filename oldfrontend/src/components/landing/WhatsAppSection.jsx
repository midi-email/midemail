import { MessageSquare, Zap, Code, ArrowRight, ArrowLeft, Phone, EllipsisVertical, CheckCheck } from 'lucide-react';

function WhatsAppIcon(props) {
  return (
    <svg
      viewBox="0 0 32 32"
      aria-hidden="true"
      className="h-4 w-4 fill-current"
      {...props}
    >
      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
    </svg>
  );
}

const features = [
  {
    icon: MessageSquare,
    title: 'Simple Chat Interface',
    description: 'Just describe your business, and our AI will create a custom website for you.',
    accent: 'text-emerald-400 bg-emerald-500/10 ring-emerald-500/40',
  },
  {
    icon: Zap,
    title: 'Lightning Fast',
    description: 'Get your website up and running in just 5-15 minutes.',
    accent: 'text-sky-400 bg-sky-500/10 ring-sky-500/40',
  },
  {
    icon: Code,
    title: 'Professional Results',
    description: 'Get a beautiful, mobile-friendly website with all the features you need.',
    accent: 'text-violet-400 bg-violet-500/10 ring-violet-500/40',
  },
];

function WhatsAppSection() {
  return (
    <section className="relative overflow-hidden bg-slate-950 py-16 sm:py-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(56,189,248,0.08),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(45,212,191,0.07),_transparent_55%)]" />

      <div className="relative mx-auto flex max-w-6xl flex-col gap-12 px-4 sm:px-6 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
        <div className="space-y-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/5 px-3 py-1 text-xs font-medium text-emerald-300">
            <WhatsAppIcon />
            <span>WhatsApp Website Builder</span>
          </div>

          <div className="space-y-4">
            <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Create Stunning Websites with{' '}
              <span className="text-green-400">WhatsApp</span>
            </h2>
            <p className="max-w-xl text-base text-blue-100 sm:text-lg">
              Turn a simple WhatsApp chat into a professional website. No complex tools, no coding — just a conversation with AI.
            </p>
          </div>

          <dl className="grid gap-4 sm:gap-5">
            {features.map((feature) => (
              <div key={feature.title} className="flex gap-3">
                <div
                  className={`mt-1 flex h-10 w-10 flex-none items-center justify-center rounded-xl ring-1 ring-inset ${feature.accent}`}
                >
                  <feature.icon className="h-5 w-5" aria-hidden="true" />
                </div>
                <div>
                  <dt className="text-sm font-semibold text-white sm:text-base">
                    {feature.title}
                  </dt>
                  <dd className="mt-1 text-sm text-blue-100/90">
                    {feature.description}
                  </dd>
                </div>
              </div>
            ))}
          </dl>

          <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
            <button className="inline-flex items-center justify-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/20 px-5 py-2.5 text-sm font-medium text-emerald-300 shadow-[0_0_40px_rgba(16,185,129,0.25)] transition hover:border-emerald-400/60 hover:bg-emerald-500/25 hover:text-emerald-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-sm">
                <WhatsAppIcon className="h-3.5 w-3.5 text-slate-950" />
              </span>
              <span>Start Building on WhatsApp</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <button className="inline-flex items-center justify-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2.5 text-sm font-medium text-slate-100 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-400/70 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">
              <span>Try Dashboard Instead</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="flex items-center justify-center lg:justify-end">
          <div className="w-[280px] sm:w-[320px] rounded-2xl bg-[#202C33] p-1.5 shadow-2xl shadow-emerald-500/20 ring-1 ring-emerald-500/40">
            <div className="flex flex-col overflow-hidden rounded-xl bg-[#111B21]">
              <div className="flex items-center justify-between bg-[#202C33] px-3 py-2 text-slate-100">
                <div className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4 text-zinc-400" aria-hidden="true" />
                  <div className="flex h-8 w-8 items-center justify-center rounded-full bg-emerald-500 text-xs font-semibold text-slate-950">
                    WC
                  </div>
                  <div className="text-xs">
                    <div className="font-semibold leading-tight">WebCraft AI</div>
                    <div className="flex items-center gap-1 text-[10px] text-emerald-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                      <span>Online • Website Builder</span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-zinc-400">
                  <Phone className="h-4 w-4" aria-hidden="true" />
                  <EllipsisVertical className="h-4 w-4" aria-hidden="true" />
                </div>
              </div>

              <div className="flex-1 space-y-2.5 bg-[#111B21] px-2.5 py-3 text-[11px] text-slate-100">
                <div className="flex justify-end">
                  <div className="max-w-[78%] space-y-1 text-right">
                    <div className="inline-flex rounded-2xl rounded-br-sm bg-[#005C4B] px-2.5 py-1.5 text-[11px] leading-snug shadow-sm">
                      Hi! I want to create a website for my business
                    </div>
                    <div className="flex items-center justify-end gap-1 text-[9px] text-zinc-400">
                      <span>2:45 PM</span>
                      <CheckCheck className="h-3 w-3 text-sky-400" aria-hidden="true" />
                    </div>
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[80%] space-y-1">
                    <div className="inline-flex rounded-2xl rounded-bl-sm bg-[#202C33] px-2.5 py-1.5 text-[11px] leading-snug text-slate-50 shadow-sm">
                      Hello! 👋 I&apos;m your WebCraft AI assistant. I can help you create a custom website in a few minutes — right here in WhatsApp.
                    </div>
                    <div className="text-[9px] text-zinc-500">2:46 PM</div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="max-w-[78%] space-y-1 text-right">
                    <div className="inline-flex rounded-2xl rounded-br-sm bg-[#005C4B] px-2.5 py-1.5 text-[11px] leading-snug shadow-sm">
                      I run a small coffee shop called &quot;The Daily Grind&quot;
                    </div>
                    <div className="text-[9px] text-zinc-400">2:48 PM</div>
                  </div>
                </div>

                <div className="flex justify-start">
                  <div className="max-w-[80%] space-y-1">
                    <div className="inline-flex rounded-2xl rounded-bl-sm bg-[#202C33] px-2.5 py-1.5 text-[11px] leading-snug text-slate-50 shadow-sm">
                      <span>
                        Great choice! ☕
                        <br />
                        <br />
                        I&apos;ll create a website that showcases:
                        <br />• Your menu
                        <br />• Location &amp; hours
                        <br />• About your café
                        <br />• Online ordering
                        <br />
                        <br />
                        Shall we get started?
                      </span>
                    </div>
                    <div className="text-[9px] text-zinc-500">2:49 PM</div>
                  </div>
                </div>

                <div className="flex justify-end">
                  <div className="max-w-[78%] space-y-1 text-right">
                    <div className="inline-flex rounded-2xl rounded-br-sm bg-[#005C4B] px-2.5 py-1.5 text-[11px] leading-snug shadow-sm">
                      Yes please! How long will it take?
                    </div>
                    <div className="text-[9px] text-zinc-400">2:50 PM</div>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 bg-[#202C33] px-2.5 py-2">
                <div className="flex-1 rounded-full bg-[#111B21] px-3 py-1.5 text-[11px] text-zinc-500">
                  Type a message
                </div>
                <button className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-emerald-500 text-slate-950 shadow-sm">
                  <svg
                    viewBox="0 0 24 24"
                    className="h-4 w-4"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M5 12h14" />
                    <path d="M12 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default WhatsAppSection;

