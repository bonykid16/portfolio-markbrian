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
    phone: { src: "/work/web/discover-malolos-walkthrough-phone.mp4", poster: "/work/web/discover-malolos-walkthrough-phone.jpg", small: "/work/web/discover-malolos-walkthrough-phone-small.mp4" },
  },
  code: "https://github.com/bonykid16/discover-malolos",
  wall: {
    // The phone reel for now. Swap in the advertisement when it is ready (upright, 9:16).
    tall: {
      src: "/work/web/discover-malolos-walkthrough-phone.mp4",
      poster: "/work/web/discover-malolos-walkthrough-phone.jpg",
      title: "Discover Malolos on a phone",
    },
    // A picture until there is a second video: put { src, poster, title } here instead (wide, 16:9).
    wide: {
      src: `${dir}/page-food.jpg`,
      alt: "The food page, A Taste of Bulacan, with a plate of local cooking",
      width: 1440,
      height: 900,
    },
    pictures: [
      {
        src: `${dir}/home-facade.jpg`,
        alt: "The 3D church up close, with the line Read the stone above the door",
        width: 1440,
        height: 900,
      },
      {
        src: `${dir}/home-culture.jpg`,
        alt: "Festival dancers in bright costumes on Paseo del Congreso, above a row of local sweets",
        width: 1440,
        height: 1941,
      },
      {
        src: `${dir}/phone-page-casa-real-3d.jpg`,
        alt: "The turnable 3D model of Casa Real on a phone",
        width: 780,
        height: 1688,
      },
    ],
  },
  phases: {
    plan: {
      lead: "Most city guides look the same, so this one had to feel made for Malolos.",
      problem: "A stock hero, a row of icon cards and a Learn more button could belong to any city.",
      builtFor: "People visiting Malolos, and locals curious about their own city.",
      leftOut: "Government seals, AI-made landmarks, and any fact that could not be checked.",
    },
    requirements: {
      lead: "Accuracy and licences came before looks.",
      mustDo: "Show heritage, food, events, businesses and a map in one guide.",
      rules: "Every photo has a checked licence and a visible credit.",
      limits: "Map pins only on verified coordinates.",
      groups: [
        {
          title: "Real photos, checked facts",
          text: "Every photo is freely licensed and credited, and every map pin sits on verified coordinates.",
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
      ],
    },
    design: {
      lead: "A heritage editorial: deep teal, gold and cream, with real photographs in front.",
      sample: "Walk into Malolos",
      groups: [
        {
          title: "From a template to a 3D walk",
          text: "The first hero looked like a template. The home page is now a 3D walk through Barasoain's plaza.",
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
      ],
    },
    build: {
      lead: "Sixteen public pages, with every page reading its content from one place.",
      pages: "Next.js and React, styled with Tailwind CSS.",
      data: "Sample content read through one file, ready to move to Supabase.",
      hardPart: "A 3D church, house and cathedral, modelled from photographs.",
      groups: [
        {
          title: "A 3D walk through the plaza",
          text: "Scrolling walks you across the plaza, up the bell tower and inside Barasoain Church.",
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
          title: "3D landmarks and old photographs",
          text: "Turn Casa Real and the cathedral in 3D, then page through a book of old photographs.",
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
      ],
    },
    test: {
      lead: "Checked by hand at phone, tablet and desktop sizes. Automated tests come with the database.",
      automated: "Not yet. Planned with the database and admin.",
      accessibility: "Written alt text on photos, and still scenes for people who prefer less motion.",
      phones: "Checked at phone size at every step.",
      security: {
        input: { status: "Done", note: "The server checks every contact message before it is sent." },
        abuse: { status: "Part done", note: "A hidden field catches simple bots. A limit per visitor is next." },
        access: { status: "Next", note: "No accounts yet. Roles and row rules come with the admin." },
        secrets: { status: "Done", note: "The email key stays on the server and out of the public code." },
        browser: { status: "Next", note: "Security headers are added before it goes online." },
        packages: { status: "Done", note: "0 known flaws in the packages it runs on, checked 28 December 2026." },
      },
      onPhones: {
        title: "On phones",
        text: "The same walk works on a phone, checked at phone size at every step.",
        images: [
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
    },
    launch: {
      lead: "Ready for search engines, waiting for its public address.",
      hosting: "Not online yet.",
      code: "Public on GitHub.",
      beforeLaunch: "Set the real address, add security headers and connect the contact email.",
      seo: {
        titles: { status: "Done", note: "Main pages, places, events, businesses and stories each have their own." },
        previews: { status: "Done", note: "A picture, title and description when a page is shared." },
        sitemap: { status: "Done", note: "Built from the content itself. Search results and the old home page stay out." },
        structured: { status: "Next", note: "Events and places can be described to Google in its own format." },
        canonical: { status: "Done", note: "Each page names its one official address." },
        pictures: { status: "Part done", note: "Photos fit each screen. The 3D scene still loads heavily on slower phones." },
      },
      scores: {
        performance: 68,
        accessibility: 100,
        bestPractices: 100,
        seo: 100,
        measured: "Google Lighthouse, phone test of the home page on my own computer, 28 December 2026.",
      },
    },
    maintain: {
      lead: "Version 1 is kept, so the redesign can always be compared or undone.",
      versionControl: "Git, with every version since 10 December 2026.",
      backups: "The committed code is on GitHub.",
      next: "Database, admin for editors, live search and automated tests.",
    },
  },
};
