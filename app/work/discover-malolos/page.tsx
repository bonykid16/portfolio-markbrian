import type { Metadata } from "next";
import { Playfair_Display, Inter } from "next/font/google";
import { CaseStudy } from "@/components/CaseStudy";
import { CASE } from "@/content/case-discover-malolos";
import { SITE } from "@/content/site";

// The project's own fonts, for the type samples far down the page, so they are not preloaded.
const headings = Playfair_Display({ subsets: ["latin"], variable: "--font-case-headings", preload: false });
const text = Inter({ subsets: ["latin"], variable: "--font-case-text", preload: false });

export const metadata: Metadata = {
  title: `${CASE.title} case study: ${SITE.name}`,
  description: CASE.summary,
};

export default function DiscoverMalolosCaseStudy() {
  return <CaseStudy study={CASE} fonts={`${headings.variable} ${text.variable}`} />;
}
