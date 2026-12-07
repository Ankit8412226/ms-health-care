import type { Metadata } from "next";
import { Geist, Geist_Mono, Montserrat } from "next/font/google";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import ConditionalConsumerLayout from "@/components/layout/ConditionalConsumerLayout";
import JsonLd from "@/components/JsonLd";
import { SITE_URL, SITE_NAME, getAllCategories } from "@/lib/seo";

const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Pharmacy",
  "@id": `${SITE_URL}/#organization`,
  name: SITE_NAME,
  legalName: "Onco Life India Pvt. Ltd.",
  url: SITE_URL,
  logo: `${SITE_URL}/logo-light.png`,
  image: `${SITE_URL}/og-image.jpg`,
  telephone: "+91-95402-94099",
  email: "support@oncolifeindia.com",
  address: {
    "@type": "PostalAddress",
    streetAddress: "23, Arya Nagar",
    addressLocality: "Loni",
    addressRegion: "Uttar Pradesh",
    postalCode: "201102",
    addressCountry: "IN",
  },
  geo: { "@type": "GeoCoordinates", latitude: 28.737672, longitude: 77.290362 },
  hasMap: "https://www.google.com/maps?q=28.737672,77.290362",
  areaServed: { "@type": "Country", name: "India" },
  openingHoursSpecification: {
    "@type": "OpeningHoursSpecification",
    dayOfWeek: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"],
    opens: "00:00",
    closes: "23:59",
  },
};

const geistSans = Geist({ variable: "--font-geist-sans", subsets: ["latin"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
// Headings: geometric sans matching the logo wordmark.
const montserrat = Montserrat({ variable: "--font-montserrat", subsets: ["latin"], weight: ["600", "700", "800", "900"], display: "swap" });

export const metadata: Metadata = {
  title: {
    // Kept under 60 characters: longer titles are truncated in results.
    default: "Buy Cancer Medicines Online in India | Onco Life India",
    template: "%s | Onco Life India",
  },
  description:
    // Kept under ~155 characters, the length shown in search results.
    "Buy 100% genuine anti-cancer & oncology medicines online in India. Licensed pharmacy, cold-chain delivery & pharmacist support.",
  keywords: [
    "online cancer pharmacy India",
    "anti-cancer medicines online",
    "buy cancer drugs online",
    "chemotherapy medicines online",
    "oncology pharmacy",
    "genuine cancer medicines",
    "prescription upload",
    "cold chain drug delivery",
    "Onco Life India",
    "oncolifeindia.com",
    "cancer supportive care",
    "critical care medicines",
  ],
  authors: [{ name: "Onco Life India Pvt. Ltd." }],
  creator: "Onco Life India",
  publisher: "Onco Life India Pvt. Ltd.",
  metadataBase: new URL("https://www.oncolifeindia.com"),
  openGraph: {
    type: "website",
    locale: "en_IN",
    url: "https://www.oncolifeindia.com",
    siteName: "Onco Life India",
    title: "Onco Life India – Licensed Online Pharmacy for Cancer Medicines",
    description:
      "Order genuine anti-cancer medicines with temperature-controlled cold chain delivery. Licensed pharmacy with pharmacist-verified prescriptions & 24/7 pharmacist support.",
    images: [
      {
        url: "https://www.oncolifeindia.com/og-image.jpg",
        width: 1200,
        height: 630,
        alt: "Onco Life India – Trusted Oncology Care Delivered",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Onco Life India – Licensed Online Pharmacy for Cancer Medicines",
    description:
      "Order 100% genuine chemotherapy & anti-cancer medicines online. Express cold chain delivery, pharmacist-verified prescriptions, licensed pharmacy.",
    images: [
      "https://www.oncolifeindia.com/og-image.jpg",
    ],
    creator: "@oncolifeindia",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  ...(process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION && {
    verification: { google: process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION },
  }),
};

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const categories = await getAllCategories();
  return (
    <html lang="en-IN" className={`${geistSans.variable} ${geistMono.variable} ${montserrat.variable}`}>
      <body>
        <JsonLd data={organizationJsonLd} />
        <AppProvider initialCategories={categories}>
          <ConditionalConsumerLayout>
            {children}
          </ConditionalConsumerLayout>
        </AppProvider>
      </body>
    </html>
  );
}
