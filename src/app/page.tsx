import type { Metadata } from "next";
import HomePage from "@/components/pages/HomePage";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, SITE_NAME, hreflang } from "@/lib/seo";

export const metadata: Metadata = {
  // Targets "onco medicine(s)" and "cancer medicines online". "Delhi NCR" for
  // local searches stays in the description; the pharmacy is in Loni (NCR).
  title: { absolute: "Onco & Cancer Medicines Online in India | Onco Life India" },
  description:
    "Buy genuine onco (cancer) medicines online at low prices. ✓ Cash on Delivery ✓ Free delivery above ₹1,100 ✓ Cold-chain shipping. Licensed pharmacy, Delhi NCR.",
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
