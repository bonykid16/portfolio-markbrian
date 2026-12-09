import type { TrackId } from "./types";

export type Track = { id: TrackId; label: string; colorClass: string };

/** Timeline tracks, top to bottom. Each service keeps its color everywhere. */
export const TRACKS: Track[] = [
  { id: "animation", label: "Animation", colorClass: "bg-animation" },
  { id: "video", label: "Video", colorClass: "bg-video" },
  { id: "social", label: "Social", colorClass: "bg-social" },
  { id: "web", label: "Web", colorClass: "bg-web" },
];
