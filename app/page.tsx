import { HeroTimeline } from "@/components/HeroTimeline";
import { SiteFooter } from "@/components/SiteFooter";
import { SiteHeader } from "@/components/SiteHeader";

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <HeroTimeline />
      </main>
      <SiteFooter />
    </>
  );
}
