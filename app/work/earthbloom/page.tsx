import type { Metadata } from "next";
import { Newsreader, Hanken_Grotesk } from "next/font/google";
import { CaseStudy } from "@/components/CaseStudy";
import { EARTHBLOOM_CASE } from "@/content/case-earthbloom";
import { SITE } from "@/content/site";

// The project's own fonts, for the type samples far down the page, so they are not preloaded.
const headings = Newsreader({ subsets: ["latin"], variable: "--font-case-headings", preload: false });
const text = Hanken_Grotesk({ subsets: ["latin"], variable: "--font-case-text", preload: false });

export const metadata: Metadata = {
  title: `${EARTHBLOOM_CASE.title} case study: ${SITE.name}`,
  description: EARTHBLOOM_CASE.summary,
};

export default function EarthbloomCaseStudy() {
  return <CaseStudy study={EARTHBLOOM_CASE} fonts={`${headings.variable} ${text.variable}`} />;
}
