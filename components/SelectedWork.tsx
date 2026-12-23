import Image from "next/image";
import { Cat } from "@/components/Cat";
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
              className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto overflow-y-hidden px-5 pb-1 pt-10 md:mx-0 md:grid md:grid-cols-2 md:gap-8 md:overflow-visible md:mt-8 md:px-0 md:pb-0 md:pt-0"
            >
              {sites.map((site, i) => (
                <li key={site.id} className={`${i % 2 ? "rise rise-late" : "rise"} relative w-[85%] min-w-0 shrink-0 snap-start md:w-auto`}>
                  <SiteCard site={site} />
                  {i === 0 && <Cat pose="peek" className="left-[86%]" />}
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

function SiteCard({ site }: { site: Site }) {
  const { url, screenshot, desktopScreenshot } = site.media;
  const live = url !== "#";
  const address = live ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : site.testProject ? "Not hosted" : "your-business.com";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-center">
      <div
        aria-hidden="true"
        className="flex items-center border-b border-line bg-surface px-4 py-2.5"
      >
        <div className="flex gap-1.5">
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
          <span className="size-2.5 rounded-full bg-line" />
        </div>
        <div className="mx-auto flex max-w-[70%] items-center gap-1.5 rounded-full border border-line bg-paper px-3 py-0.5 text-[11px] text-muted">
          <svg viewBox="0 0 16 16" className="size-3 shrink-0">
            <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span className="truncate">{address}</span>
        </div>
        <div className="w-[2.6rem]" />
      </div>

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

        {(site.caseStudy || live) && (
          <div className="mt-auto flex flex-wrap items-center justify-center gap-x-6 gap-y-2 pt-6">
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
        )}
      </div>
    </article>
  );
}
