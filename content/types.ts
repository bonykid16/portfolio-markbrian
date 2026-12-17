export type TrackId = "animation" | "video" | "social" | "web";

export type ProjectMedia =
  | { type: "video"; src: string; poster?: string }
  | { type: "youtube"; id: string; poster: string }
  | { type: "images"; srcs: string[] }
  | {
      type: "site";
      /** Phone view, upright. Fallback card image when there is no desktop screenshot. */
      screenshot: string;
      /** Desktop view, wide. Shown on the Selected work card; falls back to `screenshot`. */
      desktopScreenshot?: string;
      url: string;
    };

/** "landscape" is 16:9, "portrait" is 9:16. */
export type Orientation = "landscape" | "portrait";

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
  /** Video edits and animated shorts only: the shape of the video. Portrait when left out. */
  orientation?: Orientation;
};

export type SocialPlatform = "facebook" | "instagram" | "tiktok" | "youtube" | "linkedin";

/** One step of "How a project goes", told as a sample chat between a client and me. */
export type ProcessStep = {
  title: string;
  body: string;
  /** Which day of the project this step happens on, shown as a divider in the chat. */
  day: string;
  ask: string;
  askTime: string;
  /** Files the client sends with their message. */
  askFiles?: string[];
  /** The client reacts to their own message with a heart. */
  askLiked?: boolean;
  answer: string;
  answerTime: string;
  /** A video I send back. */
  answerVideo?: { name: string; length: string };
  /** Files I send back. */
  answerFiles?: string[];
};

/** One tappable question in "Who you'll work with", with my answer and a small card of facts. */
export type AskQuestion = {
  question: string;
  answer: string;
  card: { label: string; items: string[] };
  /** Words a visitor might type for this question. A keyword matches the start of a word. */
  keywords: string[];
};
