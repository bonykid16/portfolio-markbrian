import { About } from "@/components/About";
import { ContactForm } from "@/components/ContactForm";
import { Hero } from "@/components/Hero";
import { HowIWork } from "@/components/HowIWork";
import { ParticleDrift } from "@/components/ParticleDrift";
import { RiseOnScroll } from "@/components/RiseOnScroll";
import { SelectedWork } from "@/components/SelectedWork";
import { Services } from "@/components/Services";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";
import { Tools } from "@/components/Tools";

export default function Home() {
  return (
    <>
      <ParticleDrift />
      <SiteHeader />
      <main>
        <Hero />
        <SelectedWork />
        <Services />
        <HowIWork />
        <About />
        <Tools />
        <ContactForm />
      </main>
      <SiteFooter />
      <RiseOnScroll />
    </>
  );
}
