import type { Metadata } from "next";
import { CaseStudy } from "@/components/CaseStudy";
import { FAITH_CASE } from "@/content/case-faith-store";
import { SITE } from "@/content/site";

export const metadata: Metadata = {
  title: `${FAITH_CASE.title} case study: ${SITE.name}`,
  description: FAITH_CASE.summary,
};

export default function FaithStoreCaseStudy() {
  return <CaseStudy study={FAITH_CASE} />;
}
