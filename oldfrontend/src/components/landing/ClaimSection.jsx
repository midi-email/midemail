import { CircleCheckBig, ArrowRight } from 'lucide-react';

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

const checklistItems = [
  'Access your website dashboard',
  'Make edits and updates',
  'Create additional pages and Features',
];

function ClaimSection() {
  return (
    <section className="relative overflow-hidden bg-slate-950 py-16 sm:py-20">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(59,130,246,0.14),_transparent_55%),radial-gradient(circle_at_bottom,_rgba(56,189,248,0.08),_transparent_55%)]" />

      <div className="relative mx-auto flex max-w-5xl flex-col gap-10 px-4 sm:px-6 lg:grid lg:grid-cols-2 lg:items-center lg:gap-16 lg:px-8">
        <div className="space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700 shadow-sm">
            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-emerald-500 text-slate-950">
              <WhatsAppIcon className="h-3.5 w-3.5 text-slate-950" />
            </span>
            <span>WhatsApp Website</span>
          </div>

          <div className="space-y-3">
            <h2 className="text-balance text-3xl font-semibold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Have you made a site on WhatsApp?
            </h2>
            <p className="max-w-xl text-sm text-blue-100 sm:text-base">
              Claim your WhatsApp-built site and unlock the full WebCraft dashboard experience — advanced editing, analytics, and more.
            </p>
          </div>

          <ul className="space-y-3">
            {checklistItems.map((item) => (
              <li key={item} className="flex items-start gap-3">
                <span className="mt-0.5 rounded-full bg-emerald-500/10 p-1.5 text-emerald-400 ring-1 ring-emerald-500/40">
                  <CircleCheckBig className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="text-sm font-medium text-slate-50 sm:text-base">{item}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:justify-self-end">
          <div className="w-full max-w-md rounded-xl border border-white/10 bg-blue-50/5 p-6 shadow-xl shadow-blue-500/20 backdrop-blur">
            <div className="space-y-1.5">
              <h3 className="text-lg font-semibold text-white sm:text-xl">
                Claim Your Site Now
              </h3>
              <p className="text-sm text-blue-100/90">
                Enter the address you used when creating your site on WhatsApp to connect it to your WebCraft account.
              </p>
            </div>

            <div className="mt-5 space-y-5">
              <div className="space-y-1.5">
                <label className="text-xs font-medium text-blue-100">
                  Your WhatsApp site URL
                </label>
                <div className="flex items-stretch overflow-hidden rounded-lg border border-white/10 bg-white/5 text-sm text-white focus-within:border-blue-400/70 focus-within:ring-1 focus-within:ring-blue-500/60">
                  <span className="flex items-center px-2.5 text-xs text-blue-200 sm:text-sm">
                    https://
                  </span>
                  <input
                    type="text"
                    placeholder="your-business"
                    className="min-w-0 flex-1 bg-transparent px-1.5 py-2 text-xs outline-none placeholder:text-blue-200/70 sm:px-2 sm:text-sm"
                  />
                  <span className="flex items-center px-2.5 text-[10px] text-blue-200 sm:text-xs">
                    .pty.it.com
                  </span>
                </div>
                <p className="text-[11px] text-blue-200/80">
                  Example: <span className="font-mono">https://thedailygrind.pty.it.com</span>
                </p>
              </div>

              <button className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-medium text-white shadow-lg shadow-blue-500/30 transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-950">
                <span>Claim Your Site</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export default ClaimSection;

