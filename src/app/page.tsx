import type { Metadata } from "next";
import HomePage from "@/components/pages/HomePage";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, SITE_NAME } from "@/lib/seo";

export const metadata: Metadata = {
  title: { absolute: "Buy Cancer Medicines Online in India | Onco Life India" },
  description:
    "Buy 100% genuine anti-cancer & oncology medicines online in India. CDSCO-licensed pharmacy, cold-chain delivery & 24/7 pharmacist support.",
  alternates: { canonical: "/" },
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
