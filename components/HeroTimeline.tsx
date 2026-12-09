"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Monitor } from "@/components/Monitor";
import { Timeline } from "@/components/Timeline";
import { PROJECTS } from "@/content/projects";
import { SITE } from "@/content/site";
import type { Project } from "@/content/types";
import { usePlayhead } from "@/hooks/usePlayhead";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { clipAt, formatTimecode, layoutClips, type Clip } from "@/lib/timeline";

export function HeroTimeline({ projects = PROJECTS }: { projects?: Project[] }) {
  const reducedMotion = usePrefersReducedMotion();
  const { clips, total } = useMemo(() => layoutClips(projects), [projects]);
  const section = useRef<HTMLElement>(null);
  // Stop the frame loop while the hero is off-screen, so the rest of the page stays light.
  const [onScreen, setOnScreen] = useState(true);
  useEffect(() => {
    const el = section.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(([entry]) => setOnScreen(entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);
  const { time, playing, seek, toggle, pause } = usePlayhead(total, true, onScreen);
  // A clip the visitor picked keeps playing its own media while the playhead is paused.
  const [picked, setPicked] = useState(false);

  // Reduced motion is only known after hydration; stop the playhead once it is.
  useEffect(() => {
    if (reducedMotion) pause();
  }, [reducedMotion, pause]);

  const current = clipAt(clips, time);

  const select = (clip: Clip) => {
    seek(clip.start);
    pause();
    setPicked(true);
  };

  const togglePlay = () => {
    setPicked(false);
    toggle();
  };

  return (
    <section ref={section} id="work" aria-labelledby="hero-heading" className="mx-auto max-w-6xl px-5 pt-8 md:px-8 md:pt-14">
      <div className="grid gap-10 md:grid-cols-[1.3fr_0.7fr] md:items-end md:gap-12">
        <div className="max-w-2xl">
          <h1
            id="hero-heading"
            className="text-[2.5rem] font-bold leading-[1.02] tracking-[-0.05em] sm:text-5xl md:text-[3.75rem]"
          >
            {SITE.hero.headline}
          </h1>
          <p className="mt-5 max-w-[42ch] text-base leading-relaxed text-muted md:text-[17px]">
            {SITE.hero.sub}
          </p>
          <a
            href="#contact"
            className="mt-7 inline-block rounded-[4px] bg-ink px-5 py-3 text-sm font-semibold text-bench"
          >
            {SITE.hero.cta}
          </a>
        </div>
        <Monitor
          project={current?.project ?? null}
          playing={playing || picked}
          timecode={formatTimecode(time)}
          reducedMotion={reducedMotion}
        />
      </div>

      <div className="mt-10 md:mt-12">
        <Timeline
          clips={clips}
          total={total}
          time={time}
          playing={playing}
          activeId={current?.project.id ?? null}
          onSelect={select}
          onToggle={togglePlay}
        />
        <p className="mt-3 text-xs text-muted">{SITE.hero.timelineNote}</p>
      </div>
    </section>
  );
}
