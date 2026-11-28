import type { Metadata } from "next";
import StaticPages from "@/components/pages/StaticPages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Privacy Policy",
  description: "How Onco Life India collects, uses and protects your personal and medical information, including prescriptions and order data.",
  path: "/privacy",
});

export default function Page() {
  return <StaticPages />;
}
