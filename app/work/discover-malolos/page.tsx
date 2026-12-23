import type { Metadata } from "next";
import { CaseStudy } from "@/components/CaseStudy";
import { CASE } from "@/content/case-discover-malolos";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: `${CASE.title} case study: ${SITE.name}`,
  description: CASE.summary,
};

export default function DiscoverMalolosCaseStudy() {
  return <CaseStudy study={CASE} />;
}
