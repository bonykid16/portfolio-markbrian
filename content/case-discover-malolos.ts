/**
 * Words and pictures for the Discover Malolos case study (app/work/discover-malolos).
 * Images live in public/work/case/discover-malolos/. Facts here match the project's
 * git history and README; keep them that way.
 */

import type { CaseStudyContent } from "./types";

const dir = "/work/case/discover-malolos";

export const CASE: CaseStudyContent = {
  title: "Discover Malolos",
  summary:
    "An independent city guide for Malolos, Bulacan, where the First Philippine Republic was inaugurated in 1899.",
  spec: {
    objective:
      "A city discovery site for Malolos with real, credited photos and checked facts, plus an admin area where editors keep it up to date.",
    role: "Design and front-end development",
    status: "Front end done on sample content; database and admin next",
    fonts: [
      { role: "Headings", name: "Playfair Display" },
      { role: "Text", name: "Inter" },
    ],
    colors: [
      { name: "Deep teal", hex: "#17363a" },
      { name: "Heritage gold", hex: "#e8b84f" },
      { name: "Warm cream", hex: "#faf7f0" },
      { name: "Charcoal", hex: "#252a2b" },
    ],
    stack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "Leaflet", "Supabase"],
    madeWith: "Claude Opus 5.6",
  },
  reel: {
    src: "/work/web/discover-malolos-walkthrough.mp4",
    poster: "/work/web/discover-malolos-walkthrough.jpg",
    phone: { src: "/work/web/discover-malolos-walkthrough-phone.mp4", poster: "/work/web/discover-malolos-walkthrough-phone.jpg" },
  },
  code: "https://github.com/bonykid16/discover-malolos",
  chapters: [
    {
      id: "first-build",
      title: "From a template to a 3D walk",
      paragraphs: ["The first hero looked like a template. The home page is now a 3D walk through Barasoain's plaza."],
      images: [
        {
          src: `${dir}/02-first-hero.jpg`,
          alt: "First home page hero: a large headline over a photograph of Barasoain Church",
          width: 1440,
          height: 830,
          caption: "Before",
        },
        {
          src: `${dir}/home-hero.jpg`,
          alt: "New home page hero: a 3D Barasoain Church and plaza with the line Walk into Malolos",
          width: 1440,
          height: 900,
          caption: "After",
        },
      ],
    },
    {
      id: "content",
      title: "Real photos, checked facts",
      paragraphs: ["Every photo is freely licensed and credited, and every map pin sits on verified coordinates."],
      images: [
        {
          src: `${dir}/page-credits.jpg`,
          alt: "Photo Credits page with a grid of photos, each with its author, licence and a link to its source",
          width: 1440,
          height: 900,
          caption: "Photo credits",
        },
        {
          src: `${dir}/page-map.jpg`,
          alt: "Map page with numbered pins for the heritage places on an OpenStreetMap map, and a list of places on the left",
          width: 1440,
          height: 900,
          caption: "The map",
        },
      ],
    },
    {
      id: "walk",
      title: "A 3D walk through the plaza",
      paragraphs: ["Scrolling walks you across the plaza, up the bell tower and inside Barasoain Church."],
      images: [
        {
          src: `${dir}/home-bell-tower.jpg`,
          alt: "The home page at the bell tower: a 3D red-brick and stone tower with the line Up among the bells and a card about its eight sides",
          width: 1440,
          height: 900,
          caption: "Up among the bells",
        },
        {
          src: `${dir}/home-nave.jpg`,
          alt: "The home page inside Barasoain Church: a 3D nave with a photograph of the 1898 Malolos Congress and the line A republic began in this room",
          width: 1440,
          height: 900,
          caption: "Inside the church",
        },
      ],
    },
    {
      id: "landmarks",
      title: "3D landmarks and old photographs",
      paragraphs: ["Turn Casa Real and the cathedral in 3D, then page through a book of old photographs."],
      images: [
        {
          src: `${dir}/page-casa-real-3d.jpg`,
          alt: "Walk around Casa Real: a 3D model of the house with buttons for the corner, street side and garden side",
          width: 1440,
          height: 900,
          caption: "Casa Real, in 3D",
        },
        {
          src: `${dir}/page-cathedral-3d.jpg`,
          alt: "Stand before the cathedral: a 3D model of Malolos Cathedral with buttons for the plaza, facade, statue, bell tower, convent and a view from above",
          width: 1440,
          height: 900,
          caption: "The cathedral, in 3D",
        },
        {
          src: `${dir}/page-book-closed.jpg`,
          alt: "Malolos, from old photographs: a closed dark teal book with a gold church emblem and an Open the book button",
          width: 1440,
          height: 900,
          caption: "The book of old photographs",
        },
        {
          src: `${dir}/page-book-open.jpg`,
          alt: "The book open to an old photograph, Malolos from above around 1900, with a magnifying glass over the page",
          width: 1440,
          height: 900,
          caption: "Open, with a magnifying glass",
        },
      ],
    },
    {
      id: "phones",
      title: "On phones",
      paragraphs: ["The same walk works on a phone, checked at phone size at every step."],
      phones: [
        {
          src: `${dir}/phone-hero.jpg`,
          alt: "Home page on a phone: the headline Walk into Malolos above a 3D Barasoain Church",
          width: 780,
          height: 1688,
        },
        {
          src: `${dir}/phone-home-bell-tower.jpg`,
          alt: "Further down on a phone: the 3D bell tower with the line Up among the bells and a Ring the bells button",
          width: 780,
          height: 1688,
        },
      ],
    },
  ],
};
