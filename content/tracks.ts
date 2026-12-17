import type { TrackId } from "./types";

export type Track = { id: TrackId; label: string };

/** Timeline tracks, top to bottom. */
export const TRACKS: Track[] = [
  { id: "animation", label: "Animation" },
  { id: "video", label: "Video" },
  { id: "social", label: "Social" },
  { id: "web", label: "Web" },
];
