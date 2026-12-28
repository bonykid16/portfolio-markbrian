/**
 * Words and pictures for the EarthBloom case study (app/work/earthbloom).
 * Images live in public/work/case/earthbloom/, copied from D:\AI Website\Earthbloom\portfolio.
 * Facts match that project's README; keep them that way. The charity is fictional: always say so.
 */

import type { CaseStudyContent } from "./types";

const dir = "/work/case/earthbloom";

export const EARTHBLOOM_CASE: CaseStudyContent = {
  title: "EarthBloom",
  summary:
    "A one-page story for a fictional reforestation charity: a hill loses its forest and gets it back, thirty years told as a single day.",
  spec: {
    objective:
      "Make people care about one forest before asking them to help regrow it, in a single 3D scene that moves as they scroll.",
    role: "Design and front-end development",
    status: "Concept piece: finished and tested, not hosted",
    fonts: [
      { role: "Headings", name: "Newsreader" },
      { role: "Text", name: "Hanken Grotesk" },
    ],
    colors: [
      { name: "Ivory", hex: "#f4f1e8" },
      { name: "Sage", hex: "#a8b89a" },
      { name: "Forest", hex: "#526b54" },
      { name: "Olive", hex: "#899477" },
      { name: "Earth", hex: "#b69b7d" },
      { name: "Ink", hex: "#283b32" },
      { name: "Clay", hex: "#bd8975" },
    ],
    stack: ["React 19", "TypeScript", "Vite", "WebGL 2", "Web Audio", "Blender"],
  },
  reel: {
    src: "/work/web/earthbloom-reel.mp4",
    poster: "/work/web/earthbloom-reel.jpg",
    phone: { src: "/work/web/earthbloom-reel-phone.mp4", poster: "/work/web/earthbloom-reel-phone.jpg", small: "/work/web/earthbloom-reel-phone-small.mp4" },
  },
  wall: {
    // The phone reel for now. Swap in the advertisement when it is ready (upright, 9:16).
    tall: {
      src: "/work/web/earthbloom-reel-phone.mp4",
      poster: "/work/web/earthbloom-reel-phone.jpg",
      title: "EarthBloom on a phone",
    },
    // A picture until there is a second video: put { src, poster, title } here instead (wide, 16:9).
    wide: {
      src: `${dir}/forest-in-numbers.jpg`,
      alt: "The forest in numbers: trees, carbon and animal species beside a drawing of thirty years",
      width: 1600,
      height: 900,
    },
    pictures: [
      {
        src: "/work/web/earthbloom-desktop.jpg",
        alt: "The opening on a computer: This hill used to be a forest, beside the old tree",
        width: 1560,
        height: 800,
      },
      {
        src: `${dir}/phone-dawn-people-plant.jpg`,
        alt: "Dawn on a phone: a person in a straw hat digs on the bare hill",
        width: 780,
        height: 1688,
        crop: "bottom",
      },
      {
        src: `${dir}/phone-morning-the-owl-returns.jpg`,
        alt: "Year thirty on a phone: a deer below the regrown tree and the owl on its branch",
        width: 780,
        height: 1688,
        crop: "bottom",
      },
    ],
  },
  phases: {
    plan: {
      lead: "One owl shows how the whole hill is doing, so the story starts and ends with it.",
      problem: "Charity pages ask for help before people care.",
      builtFor: "Visitors of a fictional reforestation charity.",
      leftOut: "Real payments. The planting form is a demonstration.",
    },
    requirements: {
      lead: "One unbroken scene, for everyone who opens it.",
      mustDo: "Tell thirty years as one day, forwards and backwards, by scrolling.",
      rules: "Always say that the charity is fictional.",
      limits: "The story must still work without 3D and with less motion.",
      groups: [
        {
          title: "Plant a tree, watch the ground",
          text: "The form is part of the scene, so the seedlings in the soil change with the number of trees you choose.",
          images: [
            {
              src: `${dir}/plant-a-tree.jpg`,
              alt: "The planting form with six trees for 30 dollars chosen, beside a clearing with seedlings in the soil",
              width: 1600,
              height: 900,
              caption: "Choosing six trees",
            },
            {
              src: `${dir}/trees-planted.jpg`,
              alt: "After planting: six seedlings stand taller in the clearing, beside a card that says Six seedlings are in the ground",
              width: 1600,
              height: 900,
              caption: "Planted. It is a demonstration, so no payment is taken.",
            },
          ],
        },
      ],
    },
    design: {
      lead: "Soft forest colours that change with the hour, and a book-like serif for the story.",
      sample: "This hill used to be a forest",
      groups: [
        {
          title: "From a mockup to a story",
          text: "The early mockup was a stack of sections, and the finished site is one scene you scroll through.",
          images: [
            {
              src: `${dir}/concept-mockup.jpg`,
              alt: "The early mockup: the headline Together for a Greener Tomorrow over a tree on a hill, with a row of numbers below",
              width: 1214,
              height: 682,
              caption: "The mockup",
            },
            {
              src: `${dir}/noon-the-forest.jpg`,
              alt: "The finished opening: the headline This hill used to be a forest, with a barn owl on the branch of an old tree",
              width: 1600,
              height: 900,
              caption: "The finished site",
            },
          ],
        },
      ],
    },
    build: {
      lead: "One number, the time of day, moves the trees, the light and the words.",
      pages: "One page in React and TypeScript, built with Vite.",
      data: "No database. Every price is kept in one file.",
      hardPart: "The scroll clock, 3D drawing and sound were written for this site.",
      groups: [
        {
          title: "The owl leaves, then comes back",
          text: "The owl flies off when the forest is cut, and thirty years later it is back on the same branch.",
          images: [
            {
              src: `${dir}/dusk-the-owl-leaves.jpg`,
              alt: "Dusk on a bare hill full of stumps: the owl flies away from the last tree, with the line That evening, the owl left",
              width: 1600,
              height: 900,
              caption: "Dusk, after the trees are sold",
            },
            {
              src: `${dir}/morning-the-owl-returns.jpg`,
              alt: "Morning in the regrown forest: birds, butterflies and the owl on its branch, with the line Year thirty, the owl is back",
              width: 1600,
              height: 900,
              caption: "Morning, thirty years later",
            },
          ],
        },
        {
          title: "One tree, any time of day",
          text: "The trees are modelled in Blender, and the browser adds the colour and light of each hour as you scroll.",
          images: [
            {
              src: `${dir}/dusk-the-rain.jpg`,
              alt: "The old tree in heavy grey rain above a hill of stumps",
              width: 1600,
              height: 900,
              caption: "In the rain",
            },
            {
              src: `${dir}/night-one-seed.jpg`,
              alt: "The same tree at night under stars, letting go of its winged seeds",
              width: 1600,
              height: 900,
              caption: "At night",
            },
          ],
        },
      ],
    },
    test: {
      lead: "The full scroll, menu, form, sound and text contrast are tested in a real browser.",
      automated: "12 browser tests, each at desktop and phone size.",
      accessibility: "Automatic checks pass, and the menu works from the keyboard.",
      phones: "Every test also runs at phone size.",
      security: {
        input: { status: "Not needed", note: "The form sends nothing, so there is nothing to receive." },
        abuse: { status: "Not needed", note: "No messages, orders or accounts to abuse." },
        access: { status: "Not needed", note: "No accounts and no private pages." },
        secrets: { status: "Not needed", note: "The site uses no keys." },
        browser: { status: "Next", note: "Security headers are set where a site is hosted." },
        packages: { status: "Done", note: "0 known flaws in the packages it runs on, checked 28 December 2026." },
      },
      onPhones: {
        title: "On phones",
        text: "Phones get their own framing, with the form below the scene instead of beside it.",
        images: [
          {
            src: `${dir}/phone-noon-the-forest.jpg`,
            alt: "The opening on a phone: the headline This hill used to be a forest above the old tree and its owl",
            width: 780,
            height: 1688,
          },
          {
            src: `${dir}/phone-trees-planted.jpg`,
            alt: "The clearing on a phone after planting, with six seedlings and the line Not so bare any more",
            width: 780,
            height: 1688,
          },
        ],
      },
    },
    launch: {
      lead: "A concept piece, so it was built for launch but not hosted.",
      hosting: "Not hosted.",
      code: "Not published.",
      beforeLaunch: "Add a share picture, the real address and security headers.",
      seo: {
        titles: { status: "Done", note: "One page, with its own title and description." },
        previews: { status: "Part done", note: "A title and a line of text. The picture is next." },
        sitemap: { status: "Not needed", note: "It is a single page." },
        structured: { status: "Not needed", note: "The charity is fictional, so it is not described to Google as a real one." },
        canonical: { status: "Next", note: "Needs a public address first." },
        pictures: { status: "Part done", note: "Small script and WebP artwork. The 3D scene still loads heavily on slower phones." },
      },
      scores: {
        performance: 70,
        accessibility: 100,
        bestPractices: 100,
        seo: 92,
        measured: "Google Lighthouse, phone test of the home page on my own computer, 28 December 2026.",
      },
    },
    maintain: {
      lead: "Finished, with scripts that make the artwork, screenshots and reels again.",
      versionControl: "Not in Git yet. It moves there next.",
      backups: "Kept on my own computer for now.",
      next: "A Git history, and a share picture if it goes online.",
    },
  },
};
