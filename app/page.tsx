import Header from "@/components/landing/Header"
import Hero from "@/components/landing/Hero"
import Testimonials from "@/components/landing/Testimonials"
import OurStory from "@/components/landing/OurStory"
import ContactSection from "@/components/landing/ContactSection"
import Footer from "@/components/landing/Footer"

export default function LandingPage() {
  return (
    <div className="flex flex-col min-h-screen">
      <Header />
      <main className="flex-1">
        <Hero />
        <Testimonials />
        <OurStory />
        <ContactSection />
      </main>
      <Footer />
    </div>
  )
}
