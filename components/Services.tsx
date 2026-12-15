"use client";

import { useRef, useState, type KeyboardEvent } from "react";
import { SITE } from "@/content/site";
import { TRACKS } from "@/content/tracks";

const colorOf = (id: string) => TRACKS.find((t) => t.id === id)?.colorClass ?? "bg-line";

/** Pick a service on the left; the stage on the right shows it with a small animated sketch. */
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
    <section id="services" aria-labelledby="services-heading" className="mx-auto mt-24 max-w-6xl px-5 md:mt-32 md:px-8">
      <h2 id="services-heading" className="text-3xl font-bold tracking-[-0.03em] md:text-4xl">
        {SITE.services.heading}
      </h2>

      <div className="mt-10 grid gap-6 md:grid-cols-[17rem_1fr] md:gap-8">
        <div role="tablist" aria-label={SITE.services.heading} aria-orientation="vertical" onKeyDown={onKeyDown} className="flex flex-col gap-1.5">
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
              className="flex items-center gap-3.5 rounded-xl border border-transparent px-4 py-3.5 text-left text-base font-semibold transition-colors hover:bg-white/50 aria-selected:border-line aria-selected:bg-panel aria-selected:shadow-[0_1px_3px_rgb(0_0_0/0.06)]"
            >
              <span aria-hidden="true" className={`size-3 shrink-0 rounded-full ${colorOf(item.track)}`} />
              {item.title}
            </button>
          ))}
        </div>

        <div
          role="tabpanel"
          id="service-panel"
          aria-labelledby={`service-tab-${current.track}`}
          className="grid items-center gap-6 overflow-hidden rounded-2xl border border-line bg-panel p-6 md:min-h-[22rem] md:grid-cols-2 md:gap-8 md:p-8"
        >
          <div key={current.track} className="service-in">
            <h3 className="text-2xl font-semibold tracking-[-0.02em]">{current.title}</h3>
            <p className="mt-3 max-w-[40ch] leading-relaxed text-muted">{current.body}</p>
          </div>
          <div
            data-sketch
            aria-hidden="true"
            className={`sketch relative h-56 overflow-hidden rounded-2xl transition-colors duration-500 md:h-72 ${colorOf(current.track)}`}
          >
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
