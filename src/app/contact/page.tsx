import type { Metadata } from "next";
import StaticPages from "@/components/pages/StaticPages";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Contact Us – Pharmacist Support on WhatsApp & Call",
  description: "Reach Onco Life India for help with cancer medicine orders, prescriptions, availability and delivery. Call +91 95402 94099 or email support@oncolifeindia.com.",
  path: "/contact",
});

export default function Page() {
  return <StaticPages />;
}
