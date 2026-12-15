import type { Project } from "@/content/types";

/** The label under a video card, by track. Tracks not listed here are not video work. */
export const VIDEO_KIND: Partial<Record<Project["track"], string>> = {
  video: "Video edit",
  animation: "Animated short",
};

export const isVideoWork = (p: Project) => p.track in VIDEO_KIND;
