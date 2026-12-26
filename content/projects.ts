import type { Project } from "./types";

/**
 * Your work, in the order it appears on the page.
 * Websites and video/animation work show under Selected work; `social` work is not shown yet.
 * See HOW-TO-ADD-WORK.md.
 *
 * Entries with `sample: true` are placeholders. Replace them with real work
 * before you publish the site.
 */
export const PROJECTS: Project[] = [
  {
    id: "sample-promo",
    title: "Sample promo edit",
    track: "video",
    description: "A 30-second promo cut from raw phone footage.",
    media: { type: "images", srcs: ["/work/samples/video-1.svg"] },
    sample: true,
    orientation: "landscape",
  },
  {
    id: "wiper-story",
    title: "The wiper patent",
    track: "animation",
    orientation: "portrait",
    description:
      "An animated history short about the woman who patented the windshield wiper before cars caught on.",
    media: {
      type: "video",
      src: "/work/animation/wiper-story.mp4",
      poster: "/work/animation/wiper-story.jpg",
    },
  },
  {
    id: "discover-malolos",
    title: "Discover Malolos",
    track: "web",
    year: "2026",
    description:
      "An independent city guide for Malolos, Bulacan, where the First Philippine Republic was inaugurated in 1899. A 3D walk through the plaza of Barasoain Church, turnable 3D models of Casa Real and the cathedral, a book of old photographs and an OpenStreetMap map. Every photo is freely licensed and credited. Built with Next.js, TypeScript and Tailwind CSS.",
    caseStudy: "/work/discover-malolos",
    media: {
      type: "site",
      screenshot: "/work/web/discover-malolos-phone.jpg",
      desktopScreenshot: "/work/web/discover-malolos-desktop.jpg",
      reel: {
        src: "/work/web/discover-malolos-reel.mp4",
        poster: "/work/web/discover-malolos-reel.jpg",
        phone: { src: "/work/web/discover-malolos-reel-phone.mp4", poster: "/work/web/discover-malolos-reel-phone.jpg" },
        slides: [
          { src: "/work/case/discover-malolos/phone-hero.jpg", alt: "Home page on a phone: the headline Walk into Malolos above a 3D Barasoain Church" },
          { src: "/work/case/discover-malolos/phone-home-bell-tower.jpg", alt: "The 3D bell tower on a phone, with the line Up among the bells" },
          { src: "/work/case/discover-malolos/phone-home-nave.jpg", alt: "Inside Barasoain Church on a phone, with a photograph of the 1898 Malolos Congress" },
          { src: "/work/case/discover-malolos/phone-page-casa-real-3d.jpg", alt: "A turnable 3D model of Casa Real on a phone" },
          { src: "/work/case/discover-malolos/phone-page-map.jpg", alt: "The map of Malolos on a phone, with numbered pins for the heritage places" },
        ],
      },
      // Replace "#" with the Vercel address once it is live; that adds the "Live website" link.
      url: "#",
    },
  },
  {
    id: "faith-store",
    title: "Faith store",
    track: "web",
    year: "2026",
    description:
      "An online kitchenware store with its own admin: guest checkout, GCash payments checked by staff, stock, orders and reports. Designed in Figma, with its database planned first, then built and tested. A test project, so it was not hosted. Built with Next.js, TypeScript, Tailwind CSS and Supabase.",
    caseStudy: "/work/faith-store",
    media: {
      type: "site",
      screenshot: "/work/web/faith-store-phone.jpg",
      desktopScreenshot: "/work/web/faith-store-desktop.jpg",
      url: "#",
    },
    testProject: true,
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
    id: "tomato-pill",
    title: "The tomato pill craze",
    track: "animation",
    orientation: "portrait",
    description: "An animated history short about the 1800s tomato cure sold as medicine.",
    media: {
      type: "video",
      src: "/work/animation/tomato-pill.mp4",
      poster: "/work/animation/tomato-pill.jpg",
    },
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
    orientation: "landscape",
  },
  {
    id: "sample-menu",
    title: "Sample menu page",
    track: "web",
    description: "A mobile menu page customers open by scanning a QR code.",
    media: { type: "site", screenshot: "/work/samples/web-2.svg", url: "#" },
    sample: true,
  },
  {
    id: "sample-booking",
    title: "Sample booking page",
    track: "web",
    description: "A page where clients pick a service and book a time slot.",
    media: { type: "site", screenshot: "/work/samples/web-3.svg", url: "#" },
    sample: true,
  },
];
