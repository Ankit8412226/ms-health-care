import type { Metadata } from "next";
import HomePage from "@/components/pages/HomePage";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, SITE_NAME, hreflang } from "@/lib/seo";

export const metadata: Metadata = {
  // "Delhi NCR" for local searches ("cancer medicine supplier delhi"); the
  // pharmacy is in Loni, Ghaziabad, which is in NCR.
  title: { absolute: "Cancer Medicines Online in Delhi NCR & India | Onco Life India" },
  description:
    "Genuine anti-cancer & specialty medicines at big discounts. ✓ Cash on Delivery ✓ Free delivery above ₹1,100 ✓ Cold-chain shipping. Licensed pharmacy, Delhi NCR.",
  alternates: { canonical: "/", languages: hreflang("/") },
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": `${SITE_URL}/#website`,
  url: SITE_URL,
  name: SITE_NAME,
  publisher: { "@id": `${SITE_URL}/#organization` },
  inLanguage: "en-IN",
};

export default function Page() {
  return (
    <>
      <JsonLd data={websiteJsonLd} />
      <HomePage />
    </>
  );
}
