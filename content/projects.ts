import type { Project } from "./types";

/**
 * Your work, in the order the playhead plays it.
 * Each entry becomes one clip on its track. See HOW-TO-ADD-WORK.md.
 *
 * Everything below is a placeholder (sample: true). Replace these with real
 * work before you publish the site.
 */
export const PROJECTS: Project[] = [
  {
    id: "sample-reel",
    title: "Sample reel",
    track: "animation",
    description: "A 15-second cartoon that introduces a shop's new product.",
    media: { type: "images", srcs: ["/work/samples/animation-1.svg"] },
    sample: true,
  },
  {
    id: "sample-website",
    title: "Sample website",
    track: "web",
    description: "A one-page site with opening hours, a menu and a map.",
    media: { type: "site", screenshot: "/work/samples/web-1.svg", url: "#" },
    sample: true,
  },
  {
    id: "sample-promo",
    title: "Sample promo edit",
    track: "video",
    description: "A 30-second promo cut from raw phone footage.",
    media: { type: "images", srcs: ["/work/samples/video-1.svg"] },
    sample: true,
  },
  {
    id: "sample-pubmats",
    title: "Sample pubmat set",
    track: "social",
    description: "Three matching posts for a weekend sale.",
    media: {
      type: "images",
      srcs: [
        "/work/samples/social-1a.svg",
        "/work/samples/social-1b.svg",
        "/work/samples/social-1c.svg",
      ],
    },
    sample: true,
  },
  {
    id: "sample-mascot",
    title: "Sample mascot intro",
    track: "animation",
    description: "A brand mascot waving hello, made for the start of every video.",
    media: { type: "images", srcs: ["/work/samples/animation-2.svg"] },
    sample: true,
  },
  {
    id: "sample-poster",
    title: "Sample event poster",
    track: "social",
    description: "A poster for a school event, sized for Facebook and print.",
    media: { type: "images", srcs: ["/work/samples/social-2.svg"] },
    sample: true,
  },
  {
    id: "sample-highlights",
    title: "Sample event highlights",
    track: "video",
    description: "A one-minute highlights video with captions and music.",
    media: { type: "images", srcs: ["/work/samples/video-2.svg"] },
    sample: true,
  },
  {
    id: "sample-menu",
    title: "Sample menu page",
    track: "web",
    description: "A mobile menu page customers open by scanning a QR code.",
    media: { type: "site", screenshot: "/work/samples/web-2.svg", url: "#" },
    sample: true,
  },
];
