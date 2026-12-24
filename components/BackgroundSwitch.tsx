"use client";

import { setDriftOn, useDriftAvailable, useDriftOn } from "@/lib/driftPreference";

/**
 * The on/off switch for the moving background. It is only there when the background can be drawn,
 * so visitors with reduced motion or saved data never see a switch for something that is not running.
 */
export function BackgroundSwitch() {
  const available = useDriftAvailable();
  const on = useDriftOn();
  if (!available) return null;

  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      onClick={() => setDriftOn(!on)}
      className="inline-flex min-h-11 items-center gap-3 rounded-full px-3 hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
    >
      <span>Moving background</span>
      <span
        aria-hidden="true"
        className={`flex h-5 w-9 items-center rounded-full border border-ink p-0.5 motion-safe:transition-colors ${on ? "justify-end bg-ink" : "justify-start bg-paper"}`}
      >
        <span className={`size-3.5 rounded-full ${on ? "bg-paper" : "bg-ink"}`} />
      </span>
    </button>
  );
}
