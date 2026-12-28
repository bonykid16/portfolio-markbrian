import type { CheckStatus, SECURITY_CHECKS, SEO_CHECKS } from "@/lib/caseTemplate";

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
      /** A silent demo reel (16:9), with an optional tall (9:16) phone version shown in its corner. When set, the Selected work card is the reel and its links, with no text. */
      reel?: Reel;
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
  /** A real website that was built as a test and never put online. The card says so. */
  testProject?: boolean;
  /** Video edits and animated shorts only: the shape of the video. Portrait when left out. */
  orientation?: Orientation;
  /** Video edits and animated shorts only: how long it runs, e.g. "1:23". */
  length?: string;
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

/** A silent demo reel (16:9) and its tall (9:16) phone version: in its corner on wide screens, in its place on phones. */
export type Reel = {
  src: string;
  poster: string;
  /** `small` is a light copy (360x640) for the corner, where the phone is about 150px wide. */
  phone?: { src: string; poster: string; small: string };
};

/** The fixed facts every case study shows beside its demo reel. A row with no data is left out. */
export type CaseSpec = {
  objective: string;
  role: string;
  status: string;
  stack: string[];
  fonts?: { role: string; name: string }[];
  /** The project's own palette. Shown as swatches with the name and hex written out. */
  colors?: { name: string; hex: string }[];
  /** The AI model it was made with. Only what the owner confirms. */
  madeWith?: string;
  /** Skills used to make it. Only what the owner confirms. */
  skills?: string[];
};

export type CaseImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
  caption?: string;
  /** Too detailed to shrink, such as a diagram: on small screens it keeps its size and scrolls inside its frame. */
  wide?: boolean;
};

/** Pictures of one part of the work, with a short title and one sentence. */
export type CaseGroup = {
  title: string;
  text: string;
  /** One wide picture, or more shown two to a row (before and after, or a pair). */
  images: CaseImage[];
};

/** A video on the wall of "See it in action": MP4 with a JPG poster, both in public/. */
export type Clip = {
  src: string;
  poster: string;
  /** Read out by screen readers, and the name of the player. */
  title: string;
};

/** A picture on the wall. It is cropped to its pin from the top, or from the bottom when `crop` says so. */
export type WallPicture = CaseImage & { crop?: "bottom" };

/** "See it in action": five pins, a tall video in the middle. Without `tall` visitors do not see the wall. */
export type CaseWall = {
  /** The advertisement or demo reel, upright (9:16). */
  tall?: Clip;
  /** The wide pin at the lower right: a second video (16:9), or a picture until there is one. */
  wide: Clip | WallPicture;
  /** Upper left (wide), lower left (tall) and upper right (tall). */
  pictures: [WallPicture, WallPicture, WallPicture];
};

export type Check = { status: CheckStatus; note: string };

/** Everything between the spec sheet and the footer, by phase. Each text is one short sentence (170 characters). */
export type CasePhases = {
  plan: { lead: string; problem: string; builtFor: string; leftOut: string };
  requirements: { lead: string; mustDo: string; rules: string; limits: string; groups?: CaseGroup[] };
  design: {
    lead: string;
    /** A few words from the site itself, set in its own fonts. */
    sample: string;
    groups: CaseGroup[];
  };
  build: { lead: string; pages: string; data: string; hardPart: string; groups: CaseGroup[] };
  test: {
    lead: string;
    automated: string;
    accessibility: string;
    phones: string;
    security: Record<keyof typeof SECURITY_CHECKS, Check>;
    /** One line under the security checks, such as the result of an audit. */
    proof?: string;
    /** Phone screenshots, two in a row. */
    onPhones: CaseGroup;
  };
  launch: {
    lead: string;
    hosting: string;
    code: string;
    beforeLaunch: string;
    seo: Record<keyof typeof SEO_CHECKS, Check>;
    /** Google Lighthouse, 0 to 100. Left out until they are measured; never guessed. */
    scores?: CaseScores;
  };
  maintain: { lead: string; versionControl: string; backups: string; next: string };
};

export type CaseScores = {
  performance: number;
  accessibility: number;
  bestPractices: number;
  seo: number;
  /** How and when they were measured, shown under the numbers. */
  measured: string;
};

/** Everything on one case study page (components/CaseStudy.tsx). */
export type CaseStudyContent = {
  title: string;
  summary: string;
  /** The fixed facts, shown beside the demo reel. */
  spec: CaseSpec;
  /** The demo reel. When it is missing the page shows a "coming soon" placeholder. */
  reel?: Reel;
  /** The public code. Left out when the code is private. */
  code?: string;
  wall?: CaseWall;
  phases: CasePhases;
};
