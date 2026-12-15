export type TrackId = "animation" | "video" | "social" | "web";

export type ProjectMedia =
  | { type: "video"; src: string; poster?: string }
  | { type: "youtube"; id: string; poster: string }
  | { type: "images"; srcs: string[] }
  | {
      type: "site";
      /** Phone view, upright. Shown in the hero monitor. */
      screenshot: string;
      /** Desktop view, wide. Shown on the Selected work card; falls back to `screenshot`. */
      desktopScreenshot?: string;
      url: string;
    };

export type Project = {
  id: string;
  title: string;
  track: TrackId;
  description: string;
  client?: string;
  /** Shown on website cards in Selected work, e.g. "2026". */
  year?: string;
  /** A page or post about how the project was made. Adds a "View case study" link. */
  caseStudy?: string;
  media: ProjectMedia;
  /** Placeholder work. Shown with a "Sample" tag. */
  sample?: boolean;
};

export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "youtube" | "linkedin";
