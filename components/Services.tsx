"use client";

import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { SITE } from "@/content/site";
import { canAutoplay } from "@/lib/autoplay";
import { canTilt, degrees, lean } from "@/lib/tilt";

/** Tick marks around the dial: 28 short lines, every seventh one longer. */
const TICKS = Array.from({ length: 28 }, (_, i) => {
  const angle = (i / 28) * Math.PI * 2;
  const outer = i % 7 === 0 ? 49.5 : 47.5;
  const point = (r: number) => [50 + Math.sin(angle) * r, 50 - Math.cos(angle) * r].map((n) => n.toFixed(1));
  const [x1, y1] = point(43);
  const [x2, y2] = point(outer);
  return { x1, y1, x2, y2, strong: i % 7 === 0 };
});

/** How far the scanner turns toward the pointer, in degrees, at the edge of its stage. */
const MAX_TILT = 5;

function setTilt(el: HTMLElement, x: number, y: number) {
  el.style.setProperty("--scn-rx", degrees(x));
  el.style.setProperty("--scn-ry", degrees(y));
}

/** Pick a service on the scanner's keys; its screen shows it, with a small sketch, under a scan line. */
export function Services() {
  const items = SITE.services.items;
  const [active, setActive] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);
  const scanner = useRef<HTMLDivElement>(null);
  const video = useRef<HTMLVideoElement>(null);
  const [live, setLive] = useState(true);
  const current = items[active];
  // A key can put a clip on the screen instead of a sketch; its words then stay for screen readers only.
  const clip = current.screen;
  const angle = Math.round(-60 + (120 / Math.max(1, items.length - 1)) * active);

  // The scan line and the clip only run while the scanner is on screen.
  useEffect(() => {
    const el = scanner.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const watcher = new IntersectionObserver(([entry]) => setLive(entry.isIntersecting));
    watcher.observe(el);
    return () => watcher.disconnect();
  }, []);

  // The clip plays muted and looping, only on screen, and never with reduced motion or saved data.
  useEffect(() => {
    const el = video.current;
    if (!el) return;
    if (live && canAutoplay()) {
      el.muted = true;
      el.play()?.catch(() => {});
    } else if (!el.paused) {
      el.pause();
    }
  }, [live, clip]);

  // The scanner turns toward the pointer: its right edge goes back when the pointer is on the right, its
  // top edge goes back when the pointer is at the top. The stage is the box measured, so the scanner's own
  // tilt never moves the box it is measured against.
  function turn(e: PointerEvent<HTMLDivElement>) {
    const el = scanner.current;
    if (!el || e.pointerType === "touch" || !canTilt()) return;
    const angles = lean(e.clientX, e.clientY, e.currentTarget.getBoundingClientRect(), MAX_TILT);
    if (angles) setTilt(el, angles.rx, angles.ry);
  }

  function level() {
    if (scanner.current) setTilt(scanner.current, 0, 0);
  }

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

      <div className="scn-stage rise mt-12" onPointerMove={turn} onPointerLeave={level}>
        <div ref={scanner} data-live={live} className="scn">
          {(["tl", "tr", "bl", "br"] as const).map((at) => (
            <i key={at} data-at={at} aria-hidden="true" className="scn-screw" />
          ))}

          <div className="scn-main">
            <div className="scn-side">
              <div aria-hidden="true" className="scn-dial" style={{ "--scn-angle": `${angle}deg` } as CSSProperties}>
                <svg viewBox="0 0 100 100" className="scn-ticks">
                  {TICKS.map((t, i) => (
                    <line key={i} x1={t.x1} y1={t.y1} x2={t.x2} y2={t.y2} strokeWidth={t.strong ? 1.4 : 0.8} />
                  ))}
                </svg>
                <div className="scn-knob" />
              </div>

              <div role="tablist" aria-label={SITE.services.heading} onKeyDown={onKeyDown} className="scn-keys">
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
                    className="scn-key min-h-11"
                  >
                    {item.title}
                  </button>
                ))}
              </div>
            </div>

            <div className="scn-well">
              <div
                role="tabpanel"
                id="service-panel"
                aria-labelledby={`service-tab-${current.track}`}
                data-video={clip ? "true" : undefined}
                className="scn-screen"
              >
                {clip && (
                  <div aria-hidden="true" className="scn-video">
                    <video
                      ref={video}
                      src={clip.video}
                      poster={clip.poster}
                      muted
                      loop
                      playsInline
                      preload="none"
                      tabIndex={-1}
                    />
                  </div>
                )}
                {(["tl", "tr", "bl", "br"] as const).map((at) => (
                  <i key={at} data-at={at} aria-hidden="true" className="scn-corner" />
                ))}
                <div aria-hidden="true" className="scn-beam" />
                <div aria-hidden="true" className="scn-hud">
                  <span>Now showing</span>
                  <span>
                    {active + 1} of {items.length}
                  </span>
                </div>
                <div key={current.track} className={clip ? "service-in sr-only" : "service-in"}>
                  <h3 className="text-2xl font-semibold">{current.title}</h3>
                  <p className="mx-auto mt-3 max-w-[48ch] leading-relaxed text-muted">{current.body}</p>
                </div>
                <div data-sketch aria-hidden="true" hidden={Boolean(clip)} className="relative mx-auto mt-6 h-40 max-w-md overflow-hidden md:h-48">
                  {items.map((item, i) =>
                    item.screen ? null : (
                      <div key={item.track} className="sk-scene" data-on={i === active || undefined}>
                        <Sketch track={item.track} />
                      </div>
                    ),
                  )}
                </div>
              </div>
            </div>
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
