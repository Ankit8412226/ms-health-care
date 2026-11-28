import type { Metadata } from "next";
import StaticPages from "@/components/pages/StaticPages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Refund & Returns Policy",
  description: "Onco Life India refund and replacement policy for damaged, defective or incorrect medicines. Raise a return within 48 hours of delivery.",
  path: "/refund-returns",
});

export default function Page() {
  return <StaticPages />;
}
