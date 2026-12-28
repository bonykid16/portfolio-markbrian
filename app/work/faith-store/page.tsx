import type { Metadata } from "next";
import { Lora, Lato } from "next/font/google";
import { CaseStudy } from "@/components/CaseStudy";
import { FAITH_CASE } from "@/content/case-faith-store";
import { SITE } from "@/content/site";

// The project's own fonts, for the type samples far down the page, so they are not preloaded.
const headings = Lora({ subsets: ["latin"], variable: "--font-case-headings", preload: false });
const text = Lato({ subsets: ["latin"], weight: "400", variable: "--font-case-text", preload: false });

export const metadata: Metadata = {
  title: `${FAITH_CASE.title} case study: ${SITE.name}`,
  description: FAITH_CASE.summary,
};

export default function FaithStoreCaseStudy() {
  return <CaseStudy study={FAITH_CASE} fonts={`${headings.variable} ${text.variable}`} />;
}
