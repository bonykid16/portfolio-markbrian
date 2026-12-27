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
        src: "/work/web/discover-malolos-walkthrough.mp4",
        poster: "/work/web/discover-malolos-walkthrough.jpg",
        phone: { src: "/work/web/discover-malolos-walkthrough-phone.mp4", poster: "/work/web/discover-malolos-walkthrough-phone.jpg" },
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
    id: "earthbloom",
    title: "EarthBloom",
    track: "web",
    year: "2026",
    description:
      "A one-page scrolling story for a fictional reforestation charity. A hill loses its forest and gets it back in one unbroken 3D scene: thirty years, told as a single day. The visitor can plant trees in the same scene at the end. A concept piece, so it was not hosted. Built with React, TypeScript, WebGL and Blender.",
    caseStudy: "/work/earthbloom",
    media: {
      type: "site",
      screenshot: "/work/web/earthbloom-phone.jpg",
      desktopScreenshot: "/work/web/earthbloom-desktop.jpg",
      reel: {
        src: "/work/web/earthbloom-reel.mp4",
        poster: "/work/web/earthbloom-reel.jpg",
        phone: { src: "/work/web/earthbloom-reel-phone.mp4", poster: "/work/web/earthbloom-reel-phone.jpg" },
        slides: [
          { src: "/work/case/earthbloom/phone-noon-the-forest.jpg", alt: "The opening on a phone: the headline This hill used to be a forest above an old tree with an owl" },
          { src: "/work/case/earthbloom/phone-night-one-seed.jpg", alt: "Night on a phone: the old tree lets go of its winged seeds under the stars" },
          { src: "/work/case/earthbloom/phone-dawn-people-plant.jpg", alt: "Dawn on a phone: a person in a straw hat digs on the bare hill" },
          { src: "/work/case/earthbloom/phone-morning-the-owl-returns.jpg", alt: "Year thirty on a phone: the forest has grown back and the owl is on its branch" },
          { src: "/work/case/earthbloom/phone-forest-in-numbers.jpg", alt: "The forest in numbers on a phone: trees, carbon and animal species above a drawing of thirty years" },
        ],
      },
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
      // PC reel only for now. When the phone version is ready, add `phone` and `slides` like Discover Malolos.
      reel: { src: "/work/web/faith-store-walkthrough.mp4", poster: "/work/web/faith-store-walkthrough.jpg" },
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
