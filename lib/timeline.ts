import type { Project } from "@/content/types";

/** How long the playhead stays on each clip, in seconds. */
export const SLOT_SECONDS = 6;

/** Largest time step a single frame may advance (guards against hidden-tab jumps). */
const MAX_STEP = 0.25;

export type Clip = { project: Project; start: number; end: number };

/** Lay projects end to end in list order, so exactly one clip is under any time. */
export function layoutClips(
  projects: Project[],
  slot = SLOT_SECONDS,
): { clips: Clip[]; total: number } {
  const clips = projects.map((project, i) => ({
    project,
    start: i * slot,
    end: (i + 1) * slot,
  }));
  return { clips, total: projects.length * slot };
}

export function clipAt(clips: Clip[], t: number): Clip | null {
  return clips.find((c) => c.start <= t && t < c.end) ?? null;
}

/** Move time forward by dt (clamped), wrapping into [0, total). */
export function advance(t: number, dt: number, total: number): number {
  if (total <= 0) return 0;
  const next = t + Math.min(Math.max(dt, 0), MAX_STEP);
  return ((next % total) + total) % total;
}

export function formatTimecode(t: number): string {
  const s = Math.max(0, Math.floor(t));
  const mm = String(Math.floor(s / 60)).padStart(2, "0");
  const ss = String(s % 60).padStart(2, "0");
  return `${mm}:${ss}`;
}
