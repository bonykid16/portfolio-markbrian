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
    phone: { src: "/work/web/earthbloom-reel-phone.mp4", poster: "/work/web/earthbloom-reel-phone.jpg" },
  },
  chapters: [
    {
      id: "idea",
      title: "From a mockup to a story",
      paragraphs: ["The early mockup was a stack of sections, and the finished site is one scene you scroll through."],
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
    {
      id: "owl",
      title: "The owl leaves, then comes back",
      paragraphs: ["The owl flies off when the forest is cut, and thirty years later it is back on the same branch."],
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
      id: "light",
      title: "One tree, any time of day",
      paragraphs: ["The trees are modelled in Blender, and the browser adds the colour and light of each hour as you scroll."],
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
    {
      id: "plant",
      title: "Plant a tree, watch the ground",
      paragraphs: ["The form is part of the scene, so the seedlings in the soil change with the number of trees you choose."],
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
    {
      id: "phones",
      title: "On phones",
      paragraphs: ["Phones get their own framing, with the form below the scene instead of beside it."],
      phones: [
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
  ],
};
