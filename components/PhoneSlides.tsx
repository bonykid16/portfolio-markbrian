"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { ReelVideo } from "@/components/ReelVideo";

type Slide = { src: string; alt: string };

const frame = "w-[72%] shrink-0 snap-center overflow-hidden rounded-[1.4rem] border-[3px] border-ink bg-ink";

/**
 * Phones only: the phone reel first, then screenshots of the pages, in a sideways swipe row.
 * Nothing slides by itself. The dots below are decoration; the position is also said in words.
 */
export function PhoneSlides({ video, slides }: { video: { src: string; poster: string }; slides: Slide[] }) {
  const row = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  const total = slides.length + 1;

  useEffect(() => {
    const el = row.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const watcher = new IntersectionObserver(
      (entries) => {
        // The slide that is mostly in view is the current one.
        for (const entry of entries) {
          if (entry.isIntersecting && entry.intersectionRatio >= 0.6) {
            setActive([...el.children].indexOf(entry.target));
          }
        }
      },
      { root: el, threshold: [0.6, 0.9] },
    );
    for (const child of el.children) watcher.observe(child);
    return () => watcher.disconnect();
  }, []);

  return (
    <div className="md:hidden">
      <div
        ref={row}
        role="region"
        aria-label="Phone screenshots, swipe sideways"
        tabIndex={0}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain px-[14%] py-4 [scrollbar-width:none] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <div className={frame}>
          <ReelVideo src={video.src} poster={video.poster} className="aspect-[9/16] w-full" />
        </div>
        {slides.map((slide) => (
          <div key={slide.src} className={frame}>
            <Image
              src={slide.src}
              alt={slide.alt}
              width={780}
              height={1688}
              loading="lazy"
              sizes="60vw"
              className="block aspect-[9/16] h-auto w-full object-cover object-top"
            />
          </div>
        ))}
      </div>

      <div data-slide-dots aria-hidden="true" className="flex justify-center gap-1.5 pb-3">
        {Array.from({ length: total }, (_, i) => (
          <span
            key={i}
            data-slide-dot
            data-active={i === active}
            className={`size-1.5 rounded-full ${i === active ? "bg-ink" : "bg-line"}`}
          />
        ))}
      </div>
      <p className="sr-only" aria-live="polite">
        Screenshot {active + 1} of {total}
      </p>
    </div>
  );
}
