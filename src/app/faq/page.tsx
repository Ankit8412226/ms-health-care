import type { Metadata } from "next";
import StaticPages from "@/components/pages/StaticPages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "FAQs – Ordering Cancer Medicines Online",
  description: "Answers about licensing, prescription upload, delivery coverage, genuine sourcing and returns when buying oncology and specialty medicines from Onco Life India.",
  path: "/faq",
});

export default function Page() {
  return <StaticPages />;
}
