import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import Hero from "@/components/sections/Hero";
import Trust from "@/components/sections/Trust";
import Problem from "@/components/sections/Problem";
import Solution from "@/components/sections/Solution";
import Platform from "@/components/sections/Platform";
import Pricing from "@/components/sections/Pricing";
import Faq from "@/components/sections/Faq";
import Contact from "@/components/sections/Contact";
import Assistant from "@/components/assistant/Assistant";
import Benefits from "@/components/sections/Benefits";
import HowItWorks from "@/components/sections/HowItWorks";
import Integrations from "@/components/sections/Integrations";

export default function Home() {
  return (
    <>
      <Header />
      <main>
        <Hero />
        <Trust />
        <Problem />
        <Solution />
        <Platform />
        <Integrations />
        <HowItWorks />
        <Benefits />
        <Pricing />
        <Faq />
        <Contact />
      </main>
      <Footer />
      <Assistant ai={!!process.env.ANTHROPIC_API_KEY} whatsapp={(process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? "").replace(/\D/g, "")} />
    </>
  );
}
