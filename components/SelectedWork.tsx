import Image from "next/image";
import { BrowserBar } from "@/components/BrowserBar";
import { PhoneSlides } from "@/components/PhoneSlides";
import { ReelFrames } from "@/components/ReelFrames";
import { VideoEdits } from "@/components/VideoEdits";
import { isVideoWork } from "@/lib/videoWork";
import { PROJECTS } from "@/content/projects";
import { SITE } from "@/content/site";
import type { Project } from "@/content/types";

type Site = Project & { media: Extract<Project["media"], { type: "site" }> };

const isSite = (p: Project): p is Site => p.track === "web" && p.media.type === "site";

const linkClass =
  "inline-flex min-h-11 items-center rounded-sm text-sm font-medium text-ink underline underline-offset-4 hover:text-accent focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

/** The website and video projects again, below the hero: plain framed cards, centered. */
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
              className="relative -mx-5 mt-8 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overflow-y-hidden px-5 pb-1 md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:px-0 md:pb-0"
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

/** The card's links: the case study and the live site, when there are any. */
function SiteLinks({ site, url, live, className }: { site: Site; url: string; live: boolean; className: string }) {
  if (!site.caseStudy && !live) return null;
  return (
    <div className={className}>
      {site.caseStudy && (
        <a href={site.caseStudy} className={linkClass}>
          View case study
          <span className="sr-only">: {site.title}</span>
        </a>
      )}
      {live && (
        <a href={url} target="_blank" rel="noreferrer" className={linkClass}>
          Live website
          <span className="sr-only">: {site.title}</span>
        </a>
      )}
    </div>
  );
}

function SiteCard({ site }: { site: Site }) {
  const { url, screenshot, desktopScreenshot, reel } = site.media;
  const live = url !== "#";
  const address = live ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : site.sample ? "your-business.com" : "Not hosted";

  // A site with a demo reel is the reel and its links, with no words: the title stays for screen readers.
  if (reel) {
    return (
      <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-center">
        <h3 className="sr-only">{site.title}</h3>
        <BrowserBar address={address} />
        {reel.phone && reel.slides ? (
          <>
            {/* Wide screens: the PC reel with the phone in its corner. Phones: a swipe row of the phone reel and screenshots. */}
            <div className="hidden md:block">
              <ReelFrames reel={reel} />
            </div>
            <PhoneSlides video={reel.phone} slides={reel.slides} />
          </>
        ) : (
          <ReelFrames reel={reel} />
        )}
        <SiteLinks
          site={site}
          url={url}
          live={live}
          className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 border-t border-line px-4 py-2"
        />
      </article>
    );
  }

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-center">
      <BrowserBar address={address} />

      <div className="relative aspect-[39/20] overflow-hidden border-b border-line bg-paper">
        <Image
          src={desktopScreenshot ?? screenshot}
          alt={`${site.title}, home page`}
          fill
          sizes="(max-width: 768px) 85vw, 29rem"
          className="object-cover object-top"
        />
      </div>

      <div className="flex flex-1 flex-col items-center p-6">
        <div className="flex items-center justify-center gap-2 text-sm text-muted">
          <span className="font-medium">Website</span>
          {(site.sample || site.testProject) && (
            <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink">
              {site.sample ? "Sample" : "Test project"}
            </span>
          )}
          {site.year && <span>{site.year}</span>}
        </div>
        <h3 className="mt-3 text-2xl font-semibold leading-[1.2] tracking-[-0.02em]">{site.title}</h3>
        <p className="mt-2 max-w-[60ch] text-sm leading-normal text-muted">{site.description}</p>

        <SiteLinks site={site} url={url} live={live} className="mt-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-6" />
      </div>
    </article>
  );
}
