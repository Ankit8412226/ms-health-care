import type { Metadata } from "next";
import StaticPages from "@/components/pages/StaticPages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Terms & Conditions",
  description: "Terms governing the use of oncolifeindia.com, ordering of prescription medicines, payments and delivery.",
  path: "/terms",
});

export default function Page() {
  return <StaticPages />;
}
