import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import PageHero from "@/components/seo/PageHero";
import HelpCard from "@/components/seo/HelpCard";
import { mapApiProduct } from "@/lib/products";
import { categoryHref, productHref } from "@/lib/links";
import { SITE_URL, clip, pageMetadata } from "@/lib/seo";
import { parseSalt, saltHref, saltLabel, saltSlug } from "@/lib/salt";
import { getSaltGroups } from "@/lib/saltPages";
import { getManufacturer, manufacturerHref, maxDiscount } from "@/lib/manufacturers";

// Rendered on first request, cached and refreshed hourly with live prices (ISR).
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const m = await getManufacturer(decodeURIComponent((await params).slug));
  if (!m) return { title: "Not found", robots: { index: false } };
  const off = maxDiscount(m.products);
  return pageMetadata({
    title: `${m.name} Medicines Price List`,
    description: clip(
      `${m.products.length} ${m.name} medicines with prices` +
        (off >= 10 ? `, up to ${off}% off MRP` : "") +
        `. ✓ 100% genuine ✓ Cash on Delivery ✓ Free delivery above ₹1,100. Order online.`
    ),
    path: manufacturerHref(m.slug),
  });
}

export default async function Page({ params }: Props) {
  const m = await getManufacturer(decodeURIComponent((await params).slug));
  if (!m) notFound();
  const saltGroups = await getSaltGroups();
  const off = maxDiscount(m.products);

  const url = `${SITE_URL}${manufacturerHref(m.slug)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${m.name} Medicines Price List`,
      url,
      about: { "@type": "Organization", name: m.name },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: m.products.length,
        itemListElement: m.products.map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}${productHref(p)}`,
          name: p.name,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Manufacturers", item: `${SITE_URL}/manufacturer` },
        { "@type": "ListItem", position: 3, name: m.name, item: url },
      ],
    },
  ];

  // Group by therapy area so a long list (Cipla: 115) is easy to scan.
  const byCategory = new Map<string, { slug: string; name: string; products: typeof m.products }>();
  for (const p of m.products) {
    const slug = p.category || "others";
    const entry = byCategory.get(slug) ?? { slug, name: p.categoryName || slug, products: [] };
    entry.products.push(p);
    byCategory.set(slug, entry);
  }
  const sections = [...byCategory.values()].sort((a, b) => b.products.length - a.products.length);

  // This manufacturer's salts that have a price-comparison page.
  const salts = new Map<string, string>();
  for (const p of m.products) {
    const slug = saltSlug(parseSalt(p.salt, p.dosage).key);
    if (slug && saltGroups.has(slug) && !salts.has(slug)) salts.set(slug, saltLabel(p.salt, p.dosage));
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <JsonLd data={jsonLd} />

      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Manufacturers", href: "/manufacturer" }, { label: m.name }]}
        eyebrow="Manufacturer"
        title={`${m.name} Medicines Price List`}
        intro={
          <>
            {m.products.length} medicines made by {m.name}, sourced from licensed distributors. Pay online or with Cash
            on Delivery; prepaid orders above ₹1,100 ship free.
          </>
        }
        stats={[
          { label: "Medicines", value: String(m.products.length) },
          { label: "Therapy areas", value: String(sections.length) },
          { label: "Salts", value: String(new Set(m.products.map((p) => parseSalt(p.salt, p.dosage).key).filter(Boolean)).size) },
          { label: "Best saving", value: off >= 10 ? `${off}% off` : "–" },
        ]}
      >
        {sections.length > 1 && (
          <nav aria-label="Therapy areas" className="mt-4 flex flex-wrap gap-2">
            {sections.map((c) => (
              <a
                key={c.slug}
                href={`#c-${c.slug}`}
                className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors capitalize"
              >
                {c.name} · {c.products.length}
              </a>
            ))}
          </nav>
        )}
      </PageHero>

      <div className="space-y-12">
        {sections.map((c) => (
          <section key={c.slug} id={`c-${c.slug}`} className="scroll-mt-24">
            <div className="flex items-end justify-between gap-3 mb-4">
              <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white capitalize">
                {m.name} {c.name} medicines
                <span className="ml-2 text-sm font-semibold text-gray-400">({c.products.length})</span>
              </h2>
              <Link href={categoryHref(c.slug)} className="text-xs font-bold text-emerald-600 hover:underline whitespace-nowrap">
                All {c.name} →
              </Link>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {c.products.map((p) => (
                <ProductCard key={p._id} product={mapApiProduct(p as unknown as Record<string, unknown>)} />
              ))}
            </div>
          </section>
        ))}
      </div>

      {salts.size > 0 && (
        <section className="mt-14 border-t border-gray-100 dark:border-gray-800 pt-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
            Compare {m.name} medicines with other brands
          </h2>
          <div className="flex flex-wrap gap-2">
            {[...salts.entries()].map(([slug, label]) => (
              <Link
                key={slug}
                href={saltHref(slug)}
                className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
              >
                {label} prices
              </Link>
            ))}
          </div>
        </section>
      )}

      <HelpCard topic={`a ${m.name} medicine`} />

      <p className="mt-6 text-sm">
        <Link href="/manufacturer" className="text-emerald-600 hover:underline font-semibold">Browse all manufacturers →</Link>
      </p>
    </div>
  );
}
