"use client";

import { useEffect, useRef } from "react";
import { driftAvailable, useDriftOn } from "@/lib/driftPreference";
import { startParticleDrift, type ParticleDriftHandle } from "@/lib/particleDrift";

/**
 * A soft field of drifting letters fixed behind the whole page. Decoration only: hidden from screen
 * readers, never catches a click, not printed. It stays blank with reduced motion, when the browser
 * cannot say, when the visitor is saving data, or when they turned it off with the switch in the footer. It starts once the browser is idle so it never
 * delays the first paint, and stops while the tab is hidden.
 *
 * Phones and touch screens get a light version: about a third of the letters, one pixel per CSS
 * pixel and 30 frames a second. The canvas is as tall as the largest viewport, so the browser bar
 * sliding away never resizes it.
 */
export function ParticleDrift({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const wanted = useDriftOn();

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas || !wanted || !driftAvailable()) return;

    const light = window.matchMedia("(max-width: 639px)").matches || window.matchMedia("(pointer: coarse)").matches;

    let drift: ParticleDriftHandle | null = null;
    let watcher: IntersectionObserver | undefined;

    const begin = () => {
      drift = startParticleDrift(canvas, light ? { density: 0.35, maxDpr: 1, fps: 30 } : { density: 1, maxDpr: 1.5 });
      if (!drift) return;
      canvas.dataset.on = "true";
      if (typeof IntersectionObserver !== "undefined") {
        watcher = new IntersectionObserver(([entry]) => (entry.isIntersecting ? drift?.resume() : drift?.pause()));
        watcher.observe(canvas);
      }
    };

    const idle = typeof requestIdleCallback === "function";
    const handle = idle ? requestIdleCallback(begin) : window.setTimeout(begin, 200);

    return () => {
      if (idle) cancelIdleCallback(handle);
      else window.clearTimeout(handle);
      watcher?.disconnect();
      drift?.stop();
      delete canvas.dataset.on; // fades out
    };
  }, [wanted]);

  return (
    <canvas
      ref={ref}
      aria-hidden="true"
      className={`pointer-events-none fixed left-0 top-0 -z-10 h-lvh w-full opacity-0 transition-opacity duration-200 data-[on=true]:opacity-60 print:hidden forced-colors:hidden ${className}`.trim()}
    />
  );
}
