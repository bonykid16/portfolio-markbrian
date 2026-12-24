"use client";

import { useEffect, useRef } from "react";
import { startSandScroll } from "@/lib/sandScroll";
import { useSandAvailable } from "@/lib/sandAvailable";

/**
 * The sand scroll for the section it sits in: every `.rise` block of that section dissolves into grains
 * below a line near the bottom of the screen and condenses as it scrolls up past it. Desktop with a mouse
 * only, never with reduced motion, saved data or forced colours; everywhere else the section keeps the
 * soft rise. Take it out of the section and nothing else changes.
 */
export function SandReveal() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const available = useSandAvailable();

  useEffect(() => {
    const canvas = canvasRef.current;
    const section = canvas?.closest("section");
    if (!available || !canvas || !section) return;
    const blocks = Array.from(section.querySelectorAll<HTMLElement>(".rise"));
    // The sand takes over from the soft rise, so the two never both play on one block.
    for (const block of blocks) block.classList.remove("rise", "rise-hidden", "rise-in", "rise-late");
    canvas.dataset.on = "true";
    const sand = startSandScroll(canvas, blocks, { watch: section });
    return () => {
      sand?.stop();
      delete canvas.dataset.on;
    };
  }, [available]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-30 hidden h-lvh w-full data-[on=true]:block print:hidden forced-colors:hidden"
    />
  );
}
