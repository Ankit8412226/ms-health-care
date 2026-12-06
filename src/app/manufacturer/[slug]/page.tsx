import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { productHref } from "@/lib/links";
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

const rupees = (n?: number) => `₹${(n ?? 0).toLocaleString("en-IN")}`;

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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <JsonLd data={jsonLd} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-600">Home</Link>
        <span>/</span>
        <Link href="/manufacturer" className="hover:text-emerald-600">Manufacturers</Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300">{m.name}</span>
      </nav>

      <header className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{m.name} Medicines Price List</h1>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl">
          {m.products.length} medicines manufactured by {m.name}, sourced from licensed distributors
          {off >= 10 ? ` and priced up to ${off}% below MRP` : ""}. Pay online or with Cash on Delivery; prepaid orders
          above ₹1,100 ship free. Click a salt to compare the same medicine across all brands.
        </p>
      </header>

      <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
        <table className="w-full text-sm">
          <thead className="bg-gray-50 dark:bg-gray-900 text-left text-xs uppercase tracking-wide text-gray-500">
            <tr>
              <th className="px-4 py-3 font-semibold">Medicine</th>
              <th className="px-4 py-3 font-semibold hidden sm:table-cell">Salt</th>
              <th className="px-4 py-3 font-semibold hidden md:table-cell">Pack</th>
              <th className="px-4 py-3 font-semibold text-right">Price</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
            {m.products.map((p) => {
              const label = saltLabel(p.salt, p.dosage);
              const sSlug = saltSlug(parseSalt(p.salt, p.dosage).key);
              const saltLink = sSlug && saltGroups.has(sSlug) ? saltHref(sSlug) : null;
              const price = p.price ?? 0;
              const mrp = p.regularPrice ?? 0;
              return (
                <tr key={p._id} className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20">
                  <td className="px-4 py-3">
                    <Link href={productHref(p)} className="font-semibold text-gray-900 dark:text-white hover:text-emerald-600">
                      {p.name}
                    </Link>
                    {label && <span className="block sm:hidden text-xs text-gray-500 mt-0.5">{label}</span>}
                  </td>
                  <td className="px-4 py-3 hidden sm:table-cell text-gray-600 dark:text-gray-400">
                    {saltLink ? (
                      <Link href={saltLink} className="hover:text-emerald-600 hover:underline">{label}</Link>
                    ) : (
                      label || "–"
                    )}
                  </td>
                  <td className="px-4 py-3 text-gray-600 dark:text-gray-400 hidden md:table-cell">
                    {p.packSize && !/^n\/?a$/i.test(p.packSize.trim()) ? p.packSize : "–"}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    {price > 0 ? (
                      <>
                        <span className="font-bold text-emerald-700 dark:text-emerald-400">{rupees(price)}</span>
                        {mrp > price && (
                          <span className="block text-xs text-gray-400">
                            <span className="line-through">{rupees(mrp)}</span>{" "}
                            <span className="text-emerald-600">{Math.floor(((mrp - price) / mrp) * 100)}% off</span>
                          </span>
                        )}
                      </>
                    ) : (
                      <span className="text-gray-400">On request</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <p className="mt-8 text-sm">
        <Link href="/manufacturer" className="text-emerald-600 hover:underline font-semibold">Browse all manufacturers →</Link>
      </p>
    </div>
  );
}
