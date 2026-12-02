import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import DetailPage from "@/components/pages/DetailPage";
import { parseSalt, rankBySalt } from "@/lib/salt";
import JsonLd from "@/components/JsonLd";
import { mapApiProduct } from "@/lib/products";
import { categoryHref, productHref } from "@/lib/links";
import { SITE_URL, clip, getProduct, getProductPage, pageMetadata, type ApiProduct } from "@/lib/seo";

// Pages are rendered on first request, then cached and refreshed hourly (ISR).
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

const loadProduct = cache(async (slug: string) => getProduct(decodeURIComponent(slug)));

function titleFor(p: ApiProduct) {
  return `${p.name}${p.salt ? ` (${p.salt})` : ""} – Price, Uses & Side Effects`;
}

function descriptionFor(p: ApiProduct) {
  const strength = [p.salt, p.dosage].filter(Boolean).join(" ");
  return clip(
    `Buy ${p.name}${strength ? ` (${strength})` : ""} online at ₹${p.price}` +
      `${p.packSize ? ` for ${p.packSize.toLowerCase()}` : ""}. ${p.shortDescription || ""}`
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await loadProduct((await params).slug);
  if (!p) return { title: "Product not found", robots: { index: false } };
  return pageMetadata({
    title: titleFor(p),
    description: descriptionFor(p),
    path: productHref(p),
    image: p.image || undefined,
  });
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const p = await loadProduct(slug);
  if (!p) notFound();

  // Requested by Mongo id or an old slug → 308 to the canonical slug URL.
  if (p.slug && decodeURIComponent(slug) !== p.slug) permanentRedirect(productHref(p));

  // "Similar Products" = substitutes with the same salt, searched across the
  // whole catalogue (the search term is the composition's most selective word,
  // then rankBySalt keeps only exact ingredient matches, same strength first).
  // Same-category products are fetched as well: shown when no substitute
  // exists, and either way they give crawlers more links to follow.
  const salt = parseSalt(p.salt, p.dosage);
  const [saltPage, categoryPage] = await Promise.all([
    salt.searchTerm ? getProductPage({ search: salt.searchTerm, limit: 100, sort: "popular" }) : null,
    p.category ? getProductPage({ category: p.category, limit: 9, sort: "popular" }) : null,
  ]);
  const similar = rankBySalt(p, saltPage?.data ?? []).slice(0, 8);
  const related = (categoryPage?.data ?? []).filter((r) => r._id !== p._id && !similar.some((s) => s._id === r._id));

  const url = `${SITE_URL}${productHref(p)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${url}#product`,
      name: p.name,
      description: clip(p.shortDescription || p.description, 500),
      image: [p.image, ...(p.images || []).map((i) => i.src)].filter(Boolean),
      sku: p._id,
      brand: p.brand ? { "@type": "Brand", name: p.brand } : undefined,
      manufacturer: p.manufacturer ? { "@type": "Organization", name: p.manufacturer } : undefined,
      category: p.categoryName || undefined,
      ...(p.salt ? { additionalProperty: [{ "@type": "PropertyValue", name: "Composition", value: p.salt }] } : {}),
      offers: {
        "@type": "Offer",
        url,
        priceCurrency: "INR",
        price: p.price,
        itemCondition: "https://schema.org/NewCondition",
        seller: { "@id": `${SITE_URL}/#organization` },
      },
      ...(p.reviewCount && p.rating
        ? { aggregateRating: { "@type": "AggregateRating", ratingValue: p.rating, reviewCount: p.reviewCount } }
        : {}),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
        ...(p.category
          ? [{ "@type": "ListItem", position: 3, name: p.categoryName || p.category, item: `${SITE_URL}${categoryHref(p.category)}` }]
          : []),
        { "@type": "ListItem", position: p.category ? 4 : 3, name: p.name, item: url },
      ],
    },
  ];

  return (
    <>
      <JsonLd data={jsonLd} />
      <DetailPage
        key={p._id}
        initialProduct={mapApiProduct(p as unknown as Record<string, unknown>)}
        similar={similar.map((r) => mapApiProduct(r as unknown as Record<string, unknown>))}
        related={related.slice(0, 8).map((r) => mapApiProduct(r as unknown as Record<string, unknown>))}
      />
    </>
  );
}
