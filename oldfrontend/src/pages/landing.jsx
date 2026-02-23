import Background from '../components/landing/Background'
import Header from '../components/landing/Header'
import Hero from '../components/landing/Hero'
import HowItWorks from '../components/landing/HowItWorks'
import Features from '../components/landing/Features'
import DomainSearchSection from '../components/landing/DomainSearch'
import DealsSection from '../components/landing/DealsSection'
import PricingSection from '../components/landing/PricingSection'
import CTASection from '../components/landing/CTASection'
import Footer from '../components/landing/Footer'

export default function LandingPage() {
  return (
    <div className="relative min-h-screen bg-slate-950 font-sans text-white antialiased">
      <Background />
      <Header />
      <main>
        <Hero />
        <HowItWorks />
        <Features />
        <DomainSearchSection />
        <DealsSection />
        <PricingSection />
        <CTASection />
      </main>
      <Footer />
    </div>
  )
}
