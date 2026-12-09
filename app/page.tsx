import { ContactForm } from "@/components/ContactForm";
import { HeroTimeline } from "@/components/HeroTimeline";
import { HowIWork } from "@/components/HowIWork";
import { Services } from "@/components/Services";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroTimeline />
        <Services />
        <HowIWork />
        <ContactForm />
      </main>
      <SiteFooter />
    </>
  );
}
