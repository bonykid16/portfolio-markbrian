import type { Metadata } from "next";
import { CaseStudy } from "@/components/CaseStudy";
import { EARTHBLOOM_CASE } from "@/content/case-earthbloom";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: `${EARTHBLOOM_CASE.title} case study: ${SITE.name}`,
  description: EARTHBLOOM_CASE.summary,
};

export default function EarthbloomCaseStudy() {
  return <CaseStudy study={EARTHBLOOM_CASE} />;
}
