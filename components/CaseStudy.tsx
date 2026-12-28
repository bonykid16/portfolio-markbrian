import Link from "next/link";
import { CasePhases } from "@/components/CasePhases";
import { PhaseNav } from "@/components/PhaseNav";
import { ReelFrames } from "@/components/ReelFrames";
import { SiteFooter } from "@/components/SiteFooter";
import { SpecSheet } from "@/components/SpecSheet";
import { VideoWall } from "@/components/VideoWall";
import { SITE } from "@/content/site";
import type { CaseStudyContent } from "@/content/types";

const linkClass =
  "inline-flex min-h-11 items-center rounded-full text-sm text-muted underline-offset-4 hover:text-accent hover:underline focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent";

/**
 * The page of one project: the reel and the facts, the video wall, then the seven phases of the software development
 * life cycle. The words and pictures come from content/case-*.ts; the names of the phases from lib/caseTemplate.ts.
 */
export function CaseStudy({
  study,
  fonts = "",
}: {
  study: CaseStudyContent;
  /** Classes from next/font that set --font-case-headings and --font-case-text, for the type samples. */
  fonts?: string;
}) {
  return (
    <div className={fonts}>
      <header className="sticky top-0 z-40 border-b border-line bg-paper short:static">
        <div className="mx-auto flex max-w-5xl items-center justify-between px-5 py-2 md:px-8">
          <Link
            href="/"
            className="inline-flex min-h-11 items-center rounded-full text-[15px] font-bold tracking-[-0.02em] hover:text-accent focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent md:min-h-0"
          >
            {SITE.name}
          </Link>
          <Link href="/#selected-work" className={linkClass}>
            All work
          </Link>
        </div>
        <PhaseNav />
      </header>

      <main className="mx-auto max-w-5xl px-5 md:px-8">
        <div className="mx-auto max-w-[60ch] pt-16 text-center md:pt-24">
          <h1 className="text-[clamp(2.75rem,8vw,5rem)] font-bold leading-[0.95] tracking-[-0.05em]">{study.title}</h1>
          <p className="mt-6 text-[17px] leading-[1.65] text-muted">{study.summary}</p>
        </div>

        {/* The same top for every case study: the demo reel beside the fixed spec sheet. */}
        <div data-case-top className="mt-12 grid gap-10 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:items-start">
          <div className="overflow-hidden rounded-2xl border border-line md:sticky md:top-36">
            <ReelFrames reel={study.reel} />
          </div>
          <SpecSheet spec={study.spec} code={study.code} />
        </div>

        <div className="pb-16 md:pb-24" />

        <VideoWall wall={study.wall} />
        <CasePhases phases={study.phases} spec={study.spec} />
      </main>

      <SiteFooter />
    </div>
  );
}
