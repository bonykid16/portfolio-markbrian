"use client";

import { useCallback, useEffect, useState } from "react";
import { advance } from "@/lib/timeline";

export type Playhead = {
  time: number;
  playing: boolean;
  seek(t: number): void;
  toggle(): void;
  pause(): void;
};

/**
 * A looping playhead driven by requestAnimationFrame.
 * `active` false (e.g. the hero is off-screen) stops the frame loop without changing `playing`.
 */
export function usePlayhead(total: number, startPlaying: boolean, active = true): Playhead {
  const [time, setTime] = useState(0);
  const [playing, setPlaying] = useState(startPlaying);

  useEffect(() => {
    if (!playing || !active || total <= 0) return;
    let frame = 0;
    let last: number | null = null;
    const tick = (ts: number) => {
      if (last !== null) {
        const dt = (ts - last) / 1000;
        setTime((t) => advance(t, dt, total));
      }
      last = ts;
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing, active, total]);

  const seek = useCallback(
    (t: number) => setTime(total > 0 ? Math.min(Math.max(t, 0), total - 0.001) : 0),
    [total],
  );
  const toggle = useCallback(() => setPlaying((p) => !p), []);
  const pause = useCallback(() => setPlaying(false), []);

  return { time, playing, seek, toggle, pause };
}
