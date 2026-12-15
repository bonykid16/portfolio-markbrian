import Image from "next/image";
import { GlideIn } from "@/components/GlideIn";
import { VideoEdits } from "@/components/VideoEdits";
import { isVideoWork } from "@/lib/videoWork";
import { PROJECTS } from "@/content/projects";
import { SITE } from "@/content/site";
import type { Project } from "@/content/types";

type Site = Project & { media: Extract<Project["media"], { type: "site" }> };

const isSite = (p: Project): p is Site => p.track === "web" && p.media.type === "site";

/** The website and video projects again, below the hero: browser-window and upright cards. */
export function SelectedWork({ projects = PROJECTS }: { projects?: Project[] }) {
  const sites = projects.filter(isSite);
  const videos = projects.filter(isVideoWork);
  if (sites.length === 0 && videos.length === 0) return null;

  return (
    <section
      id="selected-work"
      aria-labelledby="work-heading"
      className="mx-auto mt-24 max-w-6xl px-5 md:mt-32 md:px-8"
    >
      <h2 id="work-heading" className="text-3xl font-bold tracking-[-0.03em] md:text-4xl">
        {SITE.work.heading}
      </h2>
      <p className="mt-3 max-w-[56ch] leading-relaxed text-muted">{SITE.work.intro}</p>

      {sites.length > 0 && (
        <div className="mt-12">
          <h3 id="websites-heading" className="text-xl font-semibold tracking-[-0.02em]">
            {SITE.work.websitesHeading}
          </h3>
          <ul aria-labelledby="websites-heading" className="mt-6 grid gap-7 md:grid-cols-2">
            {sites.map((site, i) => (
              // Left-column cards come in from the left, right-column ones from the right, a beat later.
              <GlideIn key={site.id} side={i % 2 ? "right" : "left"} delay={i % 2 ? 0.085 : 0}>
                <SiteCard site={site} />
              </GlideIn>
            ))}
          </ul>
        </div>
      )}

      {videos.length > 0 && <VideoEdits videos={videos} />}
    </section>
  );
}

function SiteCard({ site }: { site: Site }) {
  const { url, screenshot, desktopScreenshot } = site.media;
  const live = url !== "#";
  const address = live ? url.replace(/^https?:\/\//, "").replace(/\/$/, "") : "your-business.com";

  return (
    <article className="site-card flex h-full flex-col overflow-hidden rounded-2xl border border-line/80 bg-white shadow-[0_2px_8px_rgb(0_0_0/0.03)]">
      <div className="relative flex items-center border-b border-line/70 bg-panel/60 px-4 py-2.5">
        <div aria-hidden="true" className="flex gap-1.5">
          <span className="site-dot size-2.5 rounded-full bg-line" />
          <span className="site-dot size-2.5 rounded-full bg-line" />
          <span className="site-dot size-2.5 rounded-full bg-line" />
        </div>
        <div className="mx-auto flex max-w-[70%] items-center gap-1.5 rounded-full border border-line/60 bg-white/90 px-3 py-0.5 font-mono text-[11px] tracking-[-0.025em] text-muted shadow-[0_1px_2px_rgb(0_0_0/0.02)]">
          <svg viewBox="0 0 16 16" className="size-3 shrink-0" aria-hidden="true">
            <rect x="3.5" y="7" width="9" height="6.5" rx="1.5" fill="none" stroke="currentColor" strokeWidth="1.2" />
            <path d="M5.5 7V5a2.5 2.5 0 0 1 5 0v2" fill="none" stroke="currentColor" strokeWidth="1.2" />
          </svg>
          <span className="truncate">{address}</span>
        </div>
        <div className="w-[2.6rem]" />
      </div>

      <div className="relative aspect-[39/20] overflow-hidden border-b border-line/70 bg-panel/30">
        <Image
          src={desktopScreenshot ?? screenshot}
          alt={`${site.title}, home page`}
          fill
          sizes="(max-width: 768px) 100vw, 34rem"
          className="site-shot object-cover object-top"
        />
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between font-mono text-[11px] tracking-[0.05em]">
          <span className="flex items-center gap-2">
            <span className="font-medium text-ink/75">Website</span>
            {site.sample && (
              <span className="rounded-[3px] bg-bench px-1.5 py-0.5 font-sans tracking-normal text-ink">
                Sample
              </span>
            )}
          </span>
          {site.year && <span className="text-muted/60">{site.year}</span>}
        </div>
        <h3 className="mt-3 text-2xl font-semibold tracking-[-0.015em]">{site.title}</h3>
        <p className="mb-6 mt-2 text-sm leading-relaxed text-muted">{site.description}</p>

        {(site.caseStudy || live) && (
          <div className="mt-auto flex items-center justify-between gap-4 border-t border-line/50 pt-4">
            {site.caseStudy ? (
              <a href={site.caseStudy} className="group flex items-center gap-1.5 text-xs font-medium text-ink">
                View case study
                <svg
                  viewBox="0 0 12 12"
                  className="size-3 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                  aria-hidden="true"
                >
                  <path d="M3 9l6-6M4 3h5v5" fill="none" stroke="currentColor" strokeWidth="1.4" />
                </svg>
                <span className="sr-only">: {site.title}</span>
              </a>
            ) : (
              <span />
            )}
            {live && (
              <a
                href={url}
                target="_blank"
                rel="noreferrer"
                className="flex items-center gap-1.5 rounded-md border border-line/40 bg-panel/40 px-2.5 py-1 font-mono text-[11px] text-muted transition-colors hover:text-ink"
              >
                Live website
                <svg viewBox="0 0 12 12" className="size-3" aria-hidden="true">
                  <path d="M5 2H2.5v7.5H10V7M7 2h3v3M10 2L5.5 6.5" fill="none" stroke="currentColor" strokeWidth="1.1" />
                </svg>
                <span className="sr-only">: {site.title}</span>
              </a>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
