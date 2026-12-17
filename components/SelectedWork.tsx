import Image from "next/image";
import { VideoEdits } from "@/components/VideoEdits";
import { isVideoWork } from "@/lib/videoWork";
import { PROJECTS } from "@/content/projects";
import { SITE } from "@/content/site";
import type { Project } from "@/content/types";

type Site = Project & { media: Extract<Project["media"], { type: "site" }> };

const isSite = (p: Project): p is Site => p.track === "web" && p.media.type === "site";

const linkClass =
  "rounded-sm text-sm font-medium text-ink underline underline-offset-4 hover:text-accent focus-visible:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2";

/** The website and video projects again, below the hero: plain framed cards, centered. */
export function SelectedWork({ projects = PROJECTS }: { projects?: Project[] }) {
  const sites = projects.filter(isSite);
  const videos = projects.filter(isVideoWork);
  if (sites.length === 0 && videos.length === 0) return null;

  return (
    <section
      id="selected-work"
      aria-labelledby="work-heading"
      className="scroll-mt-24 px-5 py-24 md:px-8 md:py-36"
    >
      <div className="mx-auto max-w-6xl">
        <h2
          id="work-heading"
          className="text-center text-[clamp(2.25rem,5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.04em]"
        >
          {SITE.work.heading}
        </h2>
        <p className="mx-auto mt-4 max-w-[60ch] text-center text-[17px] leading-[1.65] text-muted">
          {SITE.work.intro}
        </p>

        {sites.length > 0 && (
          <div className="mt-12">
            <h3
              id="websites-heading"
              className="text-center text-2xl font-semibold leading-[1.2] tracking-[-0.02em]"
            >
              {SITE.work.websitesHeading}
            </h3>
            <ul aria-labelledby="websites-heading" className="mt-8 grid gap-8 md:grid-cols-2">
              {sites.map((site) => (
                <li key={site.id} className="min-w-0">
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

function SiteCard({ site }: { site: Site }) {
  const { url, screenshot, desktopScreenshot } = site.media;
  const live = url !== "#";
  const address = live ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "your-business.com";

  return (
    <article className="flex h-full flex-col overflow-hidden rounded-2xl border border-line bg-surface text-center">
      <div className="relative aspect-[39/20] overflow-hidden border-b border-line bg-paper">
        <Image
          src={desktopScreenshot ?? screenshot}
          alt={`${site.title}, home page`}
          fill
          sizes="(max-width: 768px) 100vw, 34rem"
          className="object-cover object-top"
        />
      </div>

      <div className="flex flex-1 flex-col items-center p-6">
        <div className="flex items-center justify-center gap-2 text-sm text-muted">
          <span className="font-medium">Website</span>
          {site.sample && (
            <span className="rounded-full border border-line bg-paper px-2.5 py-0.5 text-xs font-medium text-ink">
              Sample
            </span>
          )}
          {site.year && <span>{site.year}</span>}
        </div>
        <h3 className="mt-3 text-2xl font-semibold leading-[1.2] tracking-[-0.02em]">{site.title}</h3>
        <p className="mt-2 max-w-[60ch] text-sm leading-normal text-muted">{site.description}</p>
        <p className="mt-2 text-sm text-muted">{address}</p>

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
