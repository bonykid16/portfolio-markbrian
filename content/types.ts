export type TrackId = "animation" | "video" | "social" | "web";

export type ProjectMedia =
  | { type: "video"; src: string; poster?: string }
  | { type: "youtube"; id: string; poster: string }
  | { type: "images"; srcs: string[] }
  | { type: "site"; screenshot: string; url: string };

export type Project = {
  id: string;
  title: string;
  track: TrackId;
  description: string;
  client?: string;
  media: ProjectMedia;
  /** Placeholder work. Shown with a "Sample" tag. */
  sample?: boolean;
};
