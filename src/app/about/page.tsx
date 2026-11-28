import type { Metadata } from "next";
import StaticPages from "@/components/pages/StaticPages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "About Onco Life India – Licensed Oncology Pharmacy",
  description: "Onco Life India is a CDSCO-licensed specialty pharmacy delivering genuine anti-cancer, oncology and critical care medicines across India with cold-chain logistics.",
  path: "/about",
});

export default function Page() {
  return <StaticPages />;
}
