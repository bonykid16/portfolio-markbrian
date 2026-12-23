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
    "An online store for kitchenware, with an admin where the owner runs it. This is how it went from a written brief to a working, tested store: the design, the database, the build and the security checks. It was a test project, so it was not hosted.",
  facts: [
    { label: "Role", value: "Design, database and full-stack development" },
    { label: "Timeline", value: "19 to 23 December 2026" },
    { label: "Stack", value: "Figma, Next.js 16, React 19, TypeScript, Tailwind CSS v4, Supabase (PostgreSQL)" },
    { label: "Status", value: "Test project: finished and tested, not hosted" },
  ],
  cover: {
    src: `${dir}/home.jpg`,
    alt: "Faith store home page: logo, search, a category list and a Christmas sale banner with plates, a pot and a mug",
    width: 1440,
    height: 900,
  },
  chapters: [
    {
      id: "brief",
      title: "The brief",
      when: "19 December",
      paragraphs: [
        "The goal was a kitchenware store where people can look around, order as a guest and pay by GCash, and where the owner can run everything without touching code.",
        "Two rules shaped the whole project. Design came first: no code until the screens were approved in Figma. And nothing could pretend: no fake payments, no made-up reviews, and sample data had to be labelled as sample.",
      ],
      points: [
        "Shoppers: browse, filter, cart, guest checkout, order tracking",
        "Owner and staff: products, stock, orders, shipping fees, promo codes, reports",
        "Prices in pesos, with a shipping fee set for each area",
      ],
    },
    {
      id: "design",
      title: "Design first, in Figma",
      when: "19 to 20 December",
      paragraphs: [
        "I started with a design system: colours, type sizes, spacing, buttons, forms and product cards. From those parts came the wireframes, then the finished screens for desktop, tablet and phone, then a prototype to click through.",
        "Only after that was approved did the first code start. Each coded page was put beside its Figma screen and corrected until the two matched.",
      ],
      images: [
        {
          src: `${dir}/design-system.jpg`,
          alt: "The Figma design system: type scale, spacing, grids, icons, buttons, forms, product cards, navigation and cart parts",
          width: 1790,
          height: 1220,
          caption: "The design system. Every screen was put together from these parts.",
        },
      ],
    },
    {
      id: "first-build",
      title: "From Figma to the browser",
      when: "20 December",
      paragraphs: [
        "The first build was a prototype with sample products and drawings in place of photos. It proved the layout and the shopping steps before there was any database behind them. The store was still called Mida then.",
      ],
      images: [
        {
          src: `${dir}/figma-home.jpg`,
          alt: "The home page as designed in Figma, in white, red and black, with drawings of kitchenware",
          width: 720,
          height: 900,
          caption: "The design in Figma.",
        },
        {
          src: `${dir}/first-build.jpg`,
          alt: "The same home page built in code, matching the Figma screen",
          width: 908,
          height: 1135,
          caption: "The first build in the browser.",
        },
      ],
    },
    {
      id: "database",
      title: "Planning the database",
      when: "20 December",
      paragraphs: [
        "Before building the real store, I wrote down how it must behave: what happens when stock runs out, who can cancel an order and until when, and who may see what. The database was designed from those rules and reviewed before any of it was run.",
        "The diagram shows the tables that carry a sale. The others hold staff, carts, promo codes, messages, page content and the activity list.",
      ],
      points: [
        "Prices sit on the variant, so each colour and size can have its own price and stock",
        "An order keeps its own copy of names and prices, so later changes never rewrite old orders",
        "Money is stored in whole centavos, so totals never drift from rounding",
        "Deleted products are hidden, not erased, and can be restored",
        "Every table has its own access rules, for visitors, managers and the owner",
      ],
      images: [
        {
          src: `${dir}/erd.png`,
          alt: "Entity relationship diagram: categories have products, products have variants and images, variants have stock and appear in order items, and orders have payments, a status history, requests and a delivery zone",
          width: 2392,
          height: 1696,
          caption: "The main part of the ERD: 14 of the 35 tables.",
          wide: true,
        },
      ],
    },
    {
      id: "build",
      title: "Building the real store",
      when: "20 to 21 December",
      paragraphs: [
        "The prototype became a full store with Next.js and Supabase. The biggest decision was where the truth lives. The browser only says which items and how many. The database looks up the price, the shipping fee and the stock, and makes the order in one step.",
        "So a changed page in the browser cannot change a price, and when two people want the last piece, only the first order gets it.",
      ],
      images: [
        {
          src: `${dir}/checkout-form.jpg`,
          alt: "Checkout page with the buyer's details, province and city lists, and a summary with a promo code box",
          width: 1440,
          height: 726,
          caption: "Checkout. No account needed, and the shipping fee follows the province.",
        },
      ],
    },
    {
      id: "payments",
      title: "GCash, checked by a person",
      when: "21 to 23 December",
      paragraphs: [
        "To keep it simple for a small shop, the website itself never handles money. The buyer sends the exact total by GCash and types in the reference number. Staff check it in the store's own GCash, then record what arrived.",
        "This needed clear rules, because people pay late, pay short or do not pay at all.",
      ],
      points: [
        "Nothing can be packed before the payment is recorded",
        "An unpaid order ends after 24 hours and its stock goes back on sale",
        "Money in and money returned is a list that can be added to, never edited",
        "One reference number counts only once in the whole store",
      ],
      images: [
        {
          src: `${dir}/admin-order.jpg`,
          alt: "An order in the admin with its GCash reference number and buttons to record the payment, mark it not received or cancel",
          width: 1440,
          height: 900,
          caption: "An order waiting for its payment to be checked. The buyer is made up.",
        },
      ],
    },
    {
      id: "look",
      title: "A calmer look",
      when: "23 December",
      paragraphs: [
        "With real photos in place, the red and black design was too loud and fought with the products. I kept the layout and changed everything around it: a warm ivory page, one terracotta accent, thin lines and photos that fill their whole space. The store also got its final name, Faith.",
        "The products and photos are samples. Some photos are free stock photos and others were made with AI.",
      ],
      images: [
        {
          src: `${dir}/shop.jpg`,
          alt: "The shop page with a list of categories, filters and four product cards",
          width: 1440,
          height: 900,
          caption: "The shop, with filters and page numbers.",
        },
        {
          src: `${dir}/product.jpg`,
          alt: "A product page for cream dinner plates with a large photo, price, colour, stock and an Add to cart button",
          width: 1440,
          height: 900,
          caption: "A product page.",
        },
      ],
    },
    {
      id: "admin",
      title: "An admin that starts with the work",
      when: "20 to 23 December",
      paragraphs: [
        "Most dashboards open on charts. This one opens on what needs doing: payments to check, orders to pack, messages to answer and items that ran out. Sales come after that.",
        "The owner can change products, prices, shipping fees, pictures and store settings without a developer.",
      ],
      points: [
        "Stock changes need a reason, so the count can always be explained",
        "A new logo or banner can be previewed on the whole store, published, and put back",
        "One switch pauses the store, and the database then refuses new orders",
      ],
      images: [
        {
          src: `${dir}/admin-dashboard.jpg`,
          alt: "Admin dashboard: one payment to check, a list of tasks, a sales chart for 30 days and best sellers",
          width: 1440,
          height: 900,
          caption: "The dashboard, with sample orders and sales.",
        },
      ],
    },
    {
      id: "safety",
      title: "Making it safe",
      when: "23 December",
      paragraphs: [
        "When the store worked, I tried to break it. I wrote 63 checks, most of them attacks, and ran them on a copy of the database: changing prices, reading other people's orders, raising a role, holding stock without paying. No visitor could read another buyer's data, set a price or mark an order as paid. Still, 13 of the checks got through.",
        "The most serious ones were dealt with first, then most of the smaller ones, and the attacks were run again after each round. What depends on hosting is written down for the day the store goes online.",
      ],
      points: [
        "Every staff member signs in with a password and a code from their phone",
        "Limits on unpaid orders, messages and repeated requests",
        "Pages run only the store's own scripts and the check that a visitor is human",
        "The whole store is backed up every day, and a restore was tested",
      ],
      images: [
        {
          src: `${dir}/sign-in-code.jpg`,
          alt: "Admin sign-in asking for the 6-digit code from the authenticator app",
          width: 960,
          height: 520,
          caption: "The second step at sign-in. The database asks for it too, not only the page.",
        },
      ],
    },
    {
      id: "checks",
      title: "Checking the work",
      when: "Throughout, last full run on 23 December",
      paragraphs: [
        "Tests were written along with the features and run again before the work was saved. The final version passes 271 tests of the code and the database, and 233 more that use the store in a real browser: ordering, paying, managing stock, using only the keyboard and reading on a small phone.",
      ],
      phones: [
        {
          src: `${dir}/phone-home.jpg`,
          alt: "The store's home page on a phone, with the search, the sale banner and two categories",
          width: 780,
          height: 1688,
          caption: "The store on a phone.",
        },
        {
          src: `${dir}/phone-admin.jpg`,
          alt: "The admin dashboard on a phone, with one payment to check and a list of tasks",
          width: 780,
          height: 1688,
          caption: "The admin on a phone.",
        },
      ],
    },
    {
      id: "result",
      title: "Where it stands",
      when: "23 December",
      paragraphs: [
        "The store is finished as a test project and was not hosted. The website runs on my own computer, with sample products and no real customers, so there is no live link. The code is private.",
        "To open for real it would need hosting and a web address, the owner's GCash number, real products and photos, email to buyers, and privacy and terms pages with the business's details.",
      ],
    },
  ],
};
