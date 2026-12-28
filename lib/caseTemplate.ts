/**
 * The names every website case study shares. They live here and not in the content files, so no two projects can
 * drift apart: content/types.ts is keyed by them, and TypeScript refuses a study with a phase or a check missing.
 */

/** The software development life cycle, in order. The ids are the #links on the page. */
export const PHASES = [
  { id: "plan", name: "Plan" },
  { id: "requirements", name: "Requirements" },
  { id: "design", name: "Design" },
  { id: "build", name: "Build" },
  { id: "test", name: "Test and security" },
  { id: "launch", name: "Launch and SEO" },
  { id: "maintain", name: "Maintain" },
] as const;

export type PhaseId = (typeof PHASES)[number]["id"];

export const CHECK_STATUSES = ["Done", "Part done", "Next", "Not needed"] as const;

export type CheckStatus = (typeof CHECK_STATUSES)[number];

export const SECURITY_CHECKS = {
  input: "Input checked",
  abuse: "Spam and abuse limits",
  access: "Sign-in and access",
  secrets: "Keys and secrets",
  browser: "Browser protection",
  packages: "Package flaws",
} as const;

export const SEO_CHECKS = {
  titles: "Titles and descriptions",
  previews: "Link previews",
  sitemap: "Sitemap and robots",
  structured: "Search result data",
  canonical: "One address per page",
  pictures: "Pictures and speed",
} as const;
