"use client";

import { useEffect, useRef, useState } from "react";
import { PHASES } from "@/lib/caseTemplate";

/** Links to the seven phases, in the header. The phase being read is marked; on phones the row scrolls to it. */
export function PhaseNav() {
  const [current, setCurrent] = useState<string | null>(null);
  const row = useRef<HTMLOListElement>(null);

  useEffect(() => {
    const reading = new Set<string>();
    let atEnd = false;
    // The last phase is short: on a tall screen the page ends before it gets to the reading line.
    const mark = () => setCurrent(atEnd ? PHASES[PHASES.length - 1].id : (PHASES.findLast(({ id }) => reading.has(id))?.id ?? null));
    const onScroll = () => {
      const end = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      if (end === atEnd) return;
      atEnd = end;
      mark();
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    if (typeof IntersectionObserver === "undefined") return () => window.removeEventListener("scroll", onScroll);

    // A thin band a third of the way down the screen: at most one phase crosses it (two where they meet).
    const watcher = new IntersectionObserver(
      (entries) => {
        for (const { target, isIntersecting } of entries) {
          if (isIntersecting) reading.add(target.id);
          else reading.delete(target.id);
        }
        mark();
      },
      { rootMargin: "-33% 0px -66% 0px" },
    );
    for (const { id } of PHASES) {
      const phase = document.getElementById(id);
      if (phase) watcher.observe(phase);
    }
    return () => {
      window.removeEventListener("scroll", onScroll);
      watcher.disconnect();
    };
  }, []);

  useEffect(() => {
    const list = row.current;
    const link = list?.querySelector<HTMLElement>("[aria-current]");
    if (!list || !link || typeof list.scrollTo !== "function") return;
    // Only the row itself moves, never the page.
    list.scrollTo({ left: link.offsetLeft - (list.clientWidth - link.offsetWidth) / 2 });
  }, [current]);

  return (
    <nav aria-label="Phases" className="border-t border-line">
      <ol
        ref={row}
        className="relative mx-auto flex max-w-5xl gap-1 overflow-x-auto px-1.5 py-1.5 [scrollbar-width:none] md:px-4 lg:justify-between [&::-webkit-scrollbar]:hidden"
      >
        {PHASES.map(({ id, name }, i) => (
          <li key={id} className="shrink-0">
            <a
              href={`#${id}`}
              aria-current={current === id ? "true" : undefined}
              className={`flex min-h-11 items-center whitespace-nowrap rounded-full px-3.5 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent ${
                current === id ? "bg-ink text-paper" : "text-muted hover:text-ink"
              }`}
            >
              {i + 1}. {name}
            </a>
          </li>
        ))}
      </ol>
    </nav>
  );
}
