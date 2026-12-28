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
  reel: {
    src: "/work/web/faith-store-walkthrough.mp4",
    poster: "/work/web/faith-store-walkthrough.jpg",
    phone: { src: "/work/web/faith-store-walkthrough-phone.mp4", poster: "/work/web/faith-store-walkthrough-phone.jpg", small: "/work/web/faith-store-walkthrough-phone-small.mp4" },
  },
  wall: {
    // No upright video yet, so visitors do not see this wall. Add it like this and the wall appears:
    // tall: { src: "/work/web/faith-store-ad.mp4", poster: "/work/web/faith-store-ad.jpg", title: "Faith store in 30 seconds" },
    // A picture until there is a second video: put { src, poster, title } here instead (wide, 16:9).
    wide: {
      src: `${dir}/sign-in-code.jpg`,
      alt: "The admin sign-in asking for the 6-digit code from an authenticator app",
      width: 960,
      height: 520,
    },
    pictures: [
      {
        src: `${dir}/home.jpg`,
        alt: "The store's home page with a Christmas sale banner of pots and mugs",
        width: 1440,
        height: 900,
      },
      {
        src: `${dir}/erd.png`,
        alt: "Part of the database plan: tables for orders, products and stock, joined by lines",
        width: 2392,
        height: 1696,
      },
      {
        src: `${dir}/checkout-form.jpg`,
        alt: "The checkout form with the buyer's details and an order summary",
        width: 1440,
        height: 726,
      },
    ],
  },
  phases: {
    plan: {
      lead: "A store that one owner can run every day without a developer.",
      problem: "Buyers pay by GCash, and someone has to match each payment to its order.",
      builtFor: "Shoppers ordering as guests, and an owner who does not code.",
      leftOut: "Cash on delivery and bank transfer, switched off for now.",
    },
    requirements: {
      lead: "The rules were written down before the screens were built.",
      mustDo: "Guest checkout, stock, orders, refunds and reports.",
      rules: "Nothing is packed before a person has checked the payment.",
      limits: "The store can never sell more than it has.",
      groups: [
        {
          title: "GCash, checked by a person",
          text: "Buyers pay by GCash and staff record the payment before anything is packed.",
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
      ],
    },
    design: {
      lead: "Every screen was drawn and approved before it was coded.",
      sample: "A table everyone shares",
      groups: [
        {
          title: "Design first, in Figma",
          text: "No code until the screens were approved.",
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
          title: "A calmer look",
          text: "A warm ivory page and one terracotta accent, so the photos lead.",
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
      ],
    },
    build: {
      lead: "The database holds the rules, so a changed browser cannot get around them.",
      pages: "A store and an admin in Next.js and React.",
      data: "35 tables in Supabase, each with its own access rules.",
      hardPart: "Holding stock for unpaid orders, and letting it go on time.",
      groups: [
        {
          title: "An admin that starts with the work",
          text: "It opens on what needs doing, not on charts.",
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
      ],
    },
    test: {
      lead: "Tested from the database up to the browser, then attacked on purpose.",
      automated: "219 unit, 707 database and 192 browser checks passed at the 23 December 2026 audit.",
      accessibility: "Automatic checks are part of the browser tests.",
      phones: "Tested on desktop and on a small phone.",
      security: {
        input: { status: "Done", note: "Prices and totals are worked out by the database, never by the buyer's browser." },
        abuse: { status: "Done", note: "Limits on requests, messages and unpaid orders, plus a human check." },
        access: { status: "Done", note: "Staff sign in with a password and a code from their phone." },
        secrets: { status: "Done", note: "None found in the full Git history or in files sent to browsers." },
        browser: { status: "Done", note: "Pages run only approved scripts, and other sites cannot frame the admin." },
        packages: { status: "Done", note: "0 known flaws in 181 packages at the audit." },
      },
      proof: "In the last attack run, 63 of 67 checks were refused. The other 4 are written down as known limits.",
      onPhones: {
        title: "On phones",
        text: "Tested in a real browser, on desktop and on a small phone.",
        images: [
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
    },
    launch: {
      lead: "Built and tested for launch, but kept as a test project.",
      hosting: "Not hosted.",
      code: "Private.",
      beforeLaunch: "Real GCash number, privacy and terms pages, and live keys for the human check.",
      seo: {
        titles: { status: "Done", note: "Every product and category has its own, with the price in the description." },
        previews: { status: "Done", note: "A shared product shows its photo, name and price." },
        sitemap: { status: "Done", note: "Products and categories are listed. Cart, checkout and admin stay out." },
        structured: { status: "Done", note: "Products carry price and stock in the format Google reads." },
        canonical: { status: "Done", note: "Switches on when the store gets its public address." },
        pictures: { status: "Done", note: "Smaller copies of each photo for each screen." },
      },
      scores: {
        performance: 98,
        accessibility: 100,
        bestPractices: 100,
        seo: 100,
        measured: "Google Lighthouse, phone test of the home page on my own computer, 28 December 2026.",
      },
    },
    maintain: {
      lead: "Looked after like a real store, even as a test.",
      versionControl: "Git, with every change since 23 December 2026.",
      backups: "A daily copy, with a restore tried on a test database.",
      next: "Email alerts, and an encrypted backup kept somewhere else.",
    },
  },
};
