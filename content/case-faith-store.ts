/**
 * Words and pictures for the Faith store case study (app/work/faith-store).
 * Images live in public/work/case/faith-store/. Only the big steps are here. Facts match the
 * project's git history, database files and audit report; keep them that way.
 * The admin pictures use made-up buyers and orders. Never replace them with real ones.
 */

import type { CaseStudyContent } from "./types";

const dir = "/work/case/faith-store";

export const FAITH_CASE: CaseStudyContent = {
  title: "Faith store",
  summary:
    "An online kitchenware store with an admin where the owner runs it. A test project, so it was not hosted.",
  spec: {
    objective:
      "An online kitchenware store where people can order as a guest and pay by GCash, with an admin where the owner runs everything without touching code.",
    role: "Design, database and full-stack development",
    status: "Test project: finished and tested, not hosted",
    fonts: [
      { role: "Headings", name: "Lora" },
      { role: "Text", name: "Lato" },
    ],
    colors: [
      { name: "Cream", hex: "#faf7f2" },
      { name: "Ink", hex: "#262320" },
      { name: "Terracotta", hex: "#a4452a" },
      { name: "Gold", hex: "#b88a3a" },
    ],
    stack: ["Figma", "Next.js 16", "React 19", "TypeScript", "Tailwind CSS v4", "Supabase (PostgreSQL)"],
  },
  // PC reel only for now; add `phone` when the phone version is ready.
  reel: { src: "/work/web/faith-store-walkthrough.mp4", poster: "/work/web/faith-store-walkthrough.jpg" },
  chapters: [
    {
      id: "design",
      title: "Design first, in Figma",
      paragraphs: ["No code until the screens were approved."],
      images: [
        {
          src: `${dir}/design-system.jpg`,
          alt: "The Figma design system: type scale, spacing, grids, icons, buttons, forms, product cards, navigation and cart parts",
          width: 1790,
          height: 1220,
          caption: "The design system",
        },
      ],
    },
    {
      id: "payments",
      title: "GCash, checked by a person",
      paragraphs: ["Buyers pay by GCash and staff record the payment before anything is packed."],
      images: [
        {
          src: `${dir}/admin-order.jpg`,
          alt: "An order in the admin with its GCash reference number and buttons to record the payment, mark it not received or cancel",
          width: 1440,
          height: 900,
          caption: "An order waiting for payment. The buyer is made up.",
        },
      ],
    },
    {
      id: "look",
      title: "A calmer look",
      paragraphs: ["A warm ivory page and one terracotta accent, so the photos lead."],
      images: [
        {
          src: `${dir}/shop.jpg`,
          alt: "The shop page with a list of categories, filters and four product cards",
          width: 1440,
          height: 900,
          caption: "The shop",
        },
        {
          src: `${dir}/product.jpg`,
          alt: "A product page for cream dinner plates with a large photo, price, colour, stock and an Add to cart button",
          width: 1440,
          height: 900,
          caption: "A product page",
        },
      ],
    },
    {
      id: "admin",
      title: "An admin that starts with the work",
      paragraphs: ["It opens on what needs doing, not on charts."],
      images: [
        {
          src: `${dir}/admin-dashboard.jpg`,
          alt: "Admin dashboard: one payment to check, a list of tasks, a sales chart for 30 days and best sellers",
          width: 1440,
          height: 900,
          caption: "The dashboard, with sample orders",
        },
      ],
    },
    {
      id: "phones",
      title: "On phones",
      paragraphs: ["Tested in a real browser, on desktop and on a small phone."],
      phones: [
        {
          src: `${dir}/phone-home.jpg`,
          alt: "The store's home page on a phone, with the search, the sale banner and two categories",
          width: 780,
          height: 1688,
          caption: "The store",
        },
        {
          src: `${dir}/phone-admin.jpg`,
          alt: "The admin dashboard on a phone, with one payment to check and a list of tasks",
          width: 780,
          height: 1688,
          caption: "The admin",
        },
      ],
    },
  ],
};
