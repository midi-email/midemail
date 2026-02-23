import { Building2, ExternalLink } from 'lucide-react';

const clients = [
  { name: "ADC Funerals", category: "Funeral Services", url: "https://adcfunerals.co.za", logo: "/clients/adc-funerals-logo.webp" },
  { name: "Cabinate and Granite", category: "Home Improvement", url: "https://www.cabinetsandgranite.co.za/", logo: "/clients/cabinate.webp" },
  { name: "Chanda Muzik", category: "Music", url: "https://www.chandamuzik.co.za/", logo: "/clients/chanda-Photoroom.webp" },
  { name: "Decree", category: "Legal Services", url: "https://decree.org.za/", logo: "/clients/decree-Photoroom.webp" },
  { name: "Diesels Electric", category: "Automotive", url: "https://www.diesels.co.za/", logo: "/clients/diesels logo.webp" },
  { name: "Dynamic Builders Natal", category: "Construction", url: "https://www.dynamicbuildersnatal.co.za/", logo: "/clients/dbn-construction-logo.webp" },
  { name: "Golden Eagle MS", category: "Services", url: "https://www.goldeneaglems.co.za/", logo: "/clients/Untitled design@@.webp" },
  { name: "JirGroup", category: "IT Services", url: "https://jirgroup-2025.pty.it.com/", logo: "/clients/7A-Photoroom.webp" },
  { name: "Kellz Brands", category: "Retail", url: "https://www.kellzbrands.co.za/", logo: "/clients/kellz-brands-logo.webp" },
  { name: "Magu Auto Spares", category: "Automotive", url: "https://www.magu.co.za/", logo: "/clients/maguauto-logo.webp" },
  { name: "Mogas Finance", category: "Finance", url: "https://www.mogasfinance.co.za/", logo: "/clients/mogas2.webp" },
  { name: "Phungashe Security", category: "Security", url: "https://phungashesecurity.co.za/", logo: "/clients/phung-Photoroom.webp" },
  { name: "Not Consulting", category: "Consulting", url: "https://notconsulting.co.za/", logo: "/clients/Not consulting-Photoroom.webp" },
  { name: "PIC Page", category: "Media", url: "https://www.picpage.co.za/", logo: "/clients/PIC.webp" },
  { name: "Pro Edge", category: "Education", url: "https://www.proedgeinstitution.co.za/", logo: "/clients/proteige1.webp" },
  { name: "Simple Eats", category: "Food", url: "https://www.simpleeats.co.za/", logo: "/clients/simpleeats-logo-Photoroom.webp" },
  { name: "PSSG Global", category: "Consulting", url: "https://pssglobal.co.za/", logo: "/clients/ps-logo.webp" },
  { name: "Smokin Joes", category: "Food", url: "https://smokin-joes.pty.it.com/", logo: "/clients/Smokin-Joes-Logo-Final-1-green.webp" },
  { name: "African Farmers Journal", category: "Agriculture", url: "https://www.africanfarmersjournal.co.za/", logo: "/clients/african-farmers-logo.webp" },
  { name: "Universal Cash Registers", category: "Retail", url: "https://www.universalcashregisters.co.za/", logo: "/clients/universal-cash-registers-logo (1).webp" },
];

function ClientsSection() {
  return (
    <section id="clients" className="relative overflow-hidden py-16">
      {/* Background gradient blobs */}
      <div
        className="pointer-events-none absolute -top-[30%] -left-[10%] h-[70%] w-[70%] rounded-full bg-gradient-to-r from-blue-500/30 to-purple-500/30 blur-[100px] animate-pulse"
        aria-hidden
      />
      <div
        className="pointer-events-none absolute top-[40%] -right-[20%] h-[60%] w-[60%] rounded-full bg-gradient-to-l from-indigo-500/30 to-blue-500/30 blur-[100px] animate-pulse"
        style={{ animationDelay: '1s' }}
        aria-hidden
      />
      <div
        className="pointer-events-none absolute -bottom-[20%] left-[20%] h-[50%] w-[50%] rounded-full bg-gradient-to-t from-purple-500/30 to-blue-500/30 blur-[100px] animate-pulse"
        style={{ animationDelay: '2s' }}
        aria-hidden
      />

      {/* Header */}
      <div className="relative z-10 mx-auto max-w-4xl px-4 text-center">
        <div className="mb-4 inline-flex items-center gap-2 rounded-md border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-semibold text-white shadow-sm backdrop-blur-sm">
          <Building2 className="h-3.5 w-3.5" aria-hidden />
          <span>Trusted By Businesses</span>
        </div>
        <h2 className="text-3xl font-bold text-white sm:text-4xl lg:text-5xl">
          Join <span className="bg-gradient-to-r from-blue-400 to-indigo-400 bg-clip-text text-transparent">Hundreds</span> of Satisfied Clients
        </h2>
        <p className="mt-3 text-xl text-blue-100">
          Businesses of all sizes trust our platform to build and manage their online presence
        </p>
      </div>

      {/* Carousel with fade overlays */}
      <div className="relative z-10 mt-12">
        {/* Left fade overlay */}
        <div
          className="pointer-events-none absolute left-0 top-0 z-20 h-full w-24 flex-shrink-0 bg-gradient-to-r from-[#111827] to-transparent sm:w-32"
          aria-hidden
        />
        {/* Right fade overlay */}
        <div
          className="pointer-events-none absolute right-0 top-0 z-20 h-full w-24 flex-shrink-0 bg-gradient-to-l from-[#111827] to-transparent sm:w-32"
          aria-hidden
        />

        <div className="overflow-hidden">
          <div
            className="flex items-center gap-8 whitespace-nowrap py-6"
            style={{ animation: 'scroll-carousel 30s linear infinite' }}
          >
            {[...clients, ...clients].map((client, index) => (
              <a
                key={`${client.url}-${index}`}
                href={client.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex h-56 w-56 flex-shrink-0 transform overflow-hidden rounded-xl border border-white/20 bg-white/10 shadow-lg backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:scale-105 hover:shadow-xl"
              >
                {/* Top gradient bar */}
                <div className="absolute left-0 right-0 top-0 h-1 bg-gradient-to-r from-blue-400/50 to-indigo-400/50" />
                {/* External link icon */}
                <span className="absolute right-3 top-3 rounded-md bg-white/10 p-1.5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden>
                  <ExternalLink className="h-4 w-4 text-white" />
                </span>
                {/* Hover overlay */}
                <div className="absolute inset-0 bg-blue-400/5 opacity-0 transition-opacity group-hover:opacity-100" aria-hidden />
                {/* Card content */}
                <div className="relative flex h-full flex-col items-center justify-center gap-3 p-4 pt-5">
                  <div className="flex max-h-20 flex-1 items-center justify-center">
                    <img
                      src={client.logo}
                      alt=""
                      className="max-h-20 object-contain"
                      loading="lazy"
                    />
                  </div>
                  <span className="w-full truncate text-center font-medium text-white">
                    {client.name}
                  </span>
                  <span className="rounded border border-white/20 bg-white/10 px-2 py-0.5 text-xs text-blue-200">
                    {client.category}
                  </span>
                  <span className="rounded bg-white/10 px-3 py-1.5 text-xs text-white transition-colors group-hover:bg-white/20">
                    Visit Website
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export default ClientsSection;
