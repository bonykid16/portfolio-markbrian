import Image from "next/image";
import { BrowserWindow } from "@/components/BrowserBar";
import { FillLink } from "@/components/FillLink";
import { PhoneSlides } from "@/components/PhoneSlides";
import { ReelFrames } from "@/components/ReelFrames";
import { SlideLabel } from "@/components/SlideLabel";
import { VideoEdits } from "@/components/VideoEdits";
import { isVideoWork } from "@/lib/videoWork";
import { PROJECTS } from "@/content/projects";
import { SITE } from "@/content/site";
import type { Project } from "@/content/types";

type Site = Project & { media: Extract<Project["media"], { type: "site" }> };

const isSite = (p: Project): p is Site => p.track === "web" && p.media.type === "site";

const buttonClass =
  "inline-flex min-h-11 items-center rounded-full px-6 text-[15px] font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";
const primaryClass = `btn-slide ${buttonClass} bg-ink text-paper`;
const secondaryClass = `${buttonClass} border border-ink bg-paper text-ink motion-safe:transition-colors hover:text-paper focus-visible:text-paper`;

/** The website and video projects again, below the hero: browser windows, then the video mosaic. */
export function SelectedWork({ projects = PROJECTS }: { projects?: Project[] }) {
  const sites = projects.filter(isSite);
  const videos = projects.filter(isVideoWork);
  if (sites.length === 0 && videos.length === 0) return null;

  return (
    <section
      id="selected-work"
      aria-labelledby="work-heading"
      className="scroll-mt-24 px-5 py-16 md:px-8 md:py-24"
    >
      <div className="mx-auto max-w-[60rem]">
        <div className="rise">
          <h2
            id="work-heading"
            className="text-center text-[clamp(min(2.25rem,11.5vw),5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.04em]"
          >
            {SITE.work.heading}
          </h2>
          <p className="mx-auto mt-4 max-w-[60ch] text-center text-[17px] leading-[1.65] text-muted">
            {SITE.work.intro}
          </p>
        </div>

        {sites.length > 0 && (
          <div className="mt-12">
            <h3
              id="websites-heading"
              className="rise text-center text-2xl font-semibold leading-[1.2] tracking-[-0.02em]"
            >
              {SITE.work.websitesHeading}
            </h3>
            {/* A swipe row on phones, so four cards do not become four screens of scrolling. */}
            <ul
              aria-labelledby="websites-heading"
              className="relative -mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overflow-y-hidden px-5 pb-1 md:mx-0 md:grid md:grid-cols-2 md:gap-x-8 md:gap-y-16 md:overflow-visible md:px-0 md:pb-0"
            >
              {sites.map((site, i) => (
                <li key={site.id} className={`${i % 2 ? "rise rise-late" : "rise"} min-w-0 shrink-0 snap-start md:w-auto ${site.media.reel?.slides ? "w-full" : "w-[85%]"}${site.media.reel ? " md:col-span-2" : ""}`}>
                  <SiteCard site={site} />
                </li>
              ))}
            </ul>
          </div>
        )}

        {videos.length > 0 && <VideoEdits videos={videos} />}
      </div>
    </section>
  );
}

/** One website: the browser window, then its buttons on their own under it. No card around them and no words. */
function SiteCard({ site }: { site: Site }) {
  const { url, screenshot, desktopScreenshot, reel } = site.media;
  const live = url !== "#";
  const address = live ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : site.sample ? "your-business.com" : "Not hosted";

  return (
    <article className="flex flex-col text-center">
      {/* The name on the window's tab is decoration, so the heading is here for screen readers. */}
      <h3 className="sr-only">{site.title}</h3>
      <BrowserWindow title={site.title} address={address}>
        {!reel ? (
          <div className="relative aspect-[39/20] overflow-hidden bg-paper">
            <Image
              src={desktopScreenshot ?? screenshot}
              alt={`${site.title}, home page`}
              fill
              sizes="(max-width: 768px) 85vw, 29rem"
              className="object-cover object-top"
            />
          </div>
        ) : reel.phone && reel.slides ? (
          <>
            {/* Wide screens: the PC reel with the phone in its corner. Phones: a swipe row of the phone reel and screenshots. */}
            <div className="hidden md:block">
              <ReelFrames reel={reel} />
            </div>
            <div className="bg-surface md:hidden">
              <PhoneSlides video={reel.phone} slides={reel.slides} />
            </div>
          </>
        ) : (
          <ReelFrames reel={reel} />
        )}
      </BrowserWindow>

      {(site.caseStudy || live) && (
        <div className="mt-5 flex flex-wrap items-center justify-center gap-3 md:mt-6">
          {site.caseStudy && (
            <a href={site.caseStudy} className={primaryClass}>
              <SlideLabel>View case study</SlideLabel>
              <span className="sr-only">: {site.title}</span>
            </a>
          )}
          {live && (
            <FillLink href={url} target="_blank" rel="noreferrer" className={secondaryClass}>
              Live website
              <span className="sr-only">: {site.title}</span>
            </FillLink>
          )}
        </div>
      )}
    </article>
  );
}
