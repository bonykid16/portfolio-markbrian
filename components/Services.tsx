"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { Cat } from "@/components/Cat";
import { SITE } from "@/content/site";

/** Pick a service in the row; one panel below shows it with a small grey sketch. */
export function Services() {
  const items = SITE.services.items;
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const current = items[active];

  function onKeyDown(e: KeyboardEvent) {
    const step = e.key === "ArrowDown" || e.key === "ArrowRight" ? 1 : e.key === "ArrowUp" || e.key === "ArrowLeft" ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const next = (active + step + items.length) % items.length;
    setActive(next);
    tabs.current[next]?.focus();
  }

  return (
    <section id="services" aria-labelledby="services-heading" className="mx-auto max-w-5xl scroll-mt-24 px-5 py-16 text-center md:px-8 md:py-24">
      <h2 id="services-heading" className="rise text-[clamp(min(2.25rem,11.5vw),5vw,3.75rem)] font-semibold leading-[1.05] tracking-[-0.04em]">
        {SITE.services.heading}
      </h2>

      <div role="tablist" aria-label={SITE.services.heading} onKeyDown={onKeyDown} className="rise mt-12 flex flex-wrap justify-center gap-x-6 gap-y-2 md:gap-x-10">
        {items.map((item, i) => (
          <button
            key={item.track}
            ref={(el) => {
              tabs.current[i] = el;
            }}
            role="tab"
            id={`service-tab-${item.track}`}
            aria-selected={i === active}
            aria-controls="service-panel"
            tabIndex={i === active ? 0 : -1}
            onClick={() => setActive(i)}
            onMouseEnter={() => setActive(i)}
            className="min-h-11 border-b-2 border-transparent px-1 py-2 text-base font-medium text-muted motion-safe:transition-colors hover:text-ink aria-selected:border-accent aria-selected:text-ink"
          >
            {item.title}
          </button>
        ))}
      </div>

      <div className="rise relative mt-8">
        <Cat pose="lie" className="left-[80%]" />
        <div role="tabpanel" id="service-panel" aria-labelledby={`service-tab-${current.track}`} className="overflow-hidden rounded-2xl border border-line bg-surface p-6 md:p-10">
          <div key={current.track} className="service-in">
            <h3 className="text-2xl font-semibold">{current.title}</h3>
            <p className="mx-auto mt-3 max-w-[60ch] leading-relaxed text-muted">{current.body}</p>
          </div>
          <div data-sketch aria-hidden="true" className="relative mx-auto mt-8 h-56 max-w-md overflow-hidden md:h-72">
            {items.map((item, i) => (
              <div key={item.track} className="sk-scene" data-on={i === active || undefined}>
                <Sketch track={item.track} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function Sketch({ track }: { track: string }) {
  if (track === "animation")
    return (
      <div className="sk-phone">
        <i>
          <span className="sk-ball" />
        </i>
      </div>
    );
  if (track === "video")
    return (
      <div className="sk-timeline">
        <i />
        <i />
        <i />
      </div>
    );
  if (track === "social")
    return (
      <div className="sk-pubs">
        <i />
        <i />
        <i />
      </div>
    );
  return (
    <div className="sk-browser">
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}
