import type { Metadata } from "next";
import { Suspense } from "react";
import ShopPage from "@/components/pages/ShopPage";
import { getAllCategories, pageMetadata } from "@/lib/seo";
import { categoryHref } from "@/lib/links";

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const { category, search } = await searchParams;
  // Internal search results: crawlable links, but not indexed (thin, endless URL space).
  if (typeof search === "string" && search.trim()) {
    return { title: `Search: ${search.trim().slice(0, 60)}`, robots: { index: false, follow: true } };
  }
  const slug = typeof category === "string" && category !== "all" ? category : "";

  if (slug) {
    const match = (await getAllCategories()).find((c) => c.slug === slug);
    if (match) {
      const name = match.name || slug;
      return pageMetadata({
        title: `Buy ${name} Medicines Online in India`,
        description: `Shop genuine ${name.toLowerCase()} medicines online at the best prices. Licensed pharmacy, prescription verification and cold-chain delivery across India.`,
        // The category landing page is the indexable version of this filtered view.
        path: categoryHref(slug),
      });
    }
  }

  return pageMetadata({
    title: "Buy Anti-Cancer & Specialty Medicines Online in India",
    description:
      "Browse 1,400+ genuine oncology, anti-cancer, transplant, HIV, hepatitis and critical care medicines. Discounted prices, licensed pharmacy, delivery across India.",
    path: "/shop",
  });
}

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-500">Loading Shop...</div>}>
      <ShopPage />
    </Suspense>
  );
}
