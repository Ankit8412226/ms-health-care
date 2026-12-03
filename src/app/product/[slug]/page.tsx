import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import DetailPage from "@/components/pages/DetailPage";
import { parseSalt, rankBySalt, saltHref, saltLabel, saltSlug } from "@/lib/salt";
import { getSaltGroup } from "@/lib/saltPages";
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

/**
 * Same-salt substitutes, searched across the whole catalogue (the search term
 * is the composition's most selective word; rankBySalt keeps only exact
 * ingredient matches, same strength first). Shared by the metadata and the
 * page, and the underlying fetch is cached, so it costs one API call.
 */
const loadSimilar = cache(async (p: ApiProduct) => {
  const { searchTerm } = parseSalt(p.salt, p.dosage);
  if (!searchTerm) return [];
  const page = await getProductPage({ search: searchTerm, limit: 100, sort: "popular" });
  return rankBySalt(p, page.data).slice(0, 8);
});

// Targets "<brand> price in india", "<brand> uses / side effects",
// "<salt> substitute". "Substitutes" only appears when the page lists some.
function titleFor(p: ApiProduct, substitutes: number) {
  const salt = saltLabel(p.salt, p.dosage);
  const showSalt = salt && !p.name.toLowerCase().includes(salt.toLowerCase());
  return (
    `${p.name}${showSalt ? ` (${salt})` : ""} – Price in India, Uses, Side Effects` +
    (substitutes > 0 ? " & Substitutes" : "")
  );
}

function descriptionFor(p: ApiProduct, substitutes: number) {
  const salt = saltLabel(p.salt, p.dosage);
  const { strength } = parseSalt(p.salt, p.dosage);
  const composition = [salt, strength.replace(/\+/g, " + ")].filter(Boolean).join(" ");
  // Some rows have price 0 or pack size "n/a"; leave those out rather than print them.
  const pack = p.packSize && !/^n\/?a$/i.test(p.packSize.trim()) ? ` for ${p.packSize.toLowerCase()}` : "";
  const price = (p.price ?? 0) > 0 ? ` at ₹${p.price}${pack}` : "";
  const check =
    substitutes > 0
      ? `Check uses, side effects and ${substitutes} substitute${substitutes > 1 ? "s" : ""} with the same salt.`
      : "Check uses and side effects.";
  return clip(
    `Buy ${p.name}${composition ? ` (${composition})` : ""} online in India${price}. ${check} ${p.shortDescription || ""}`
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await loadProduct((await params).slug);
  if (!p) return { title: "Product not found", robots: { index: false } };
  const similar = await loadSimilar(p);
  return pageMetadata({
    title: titleFor(p, similar.length),
    description: descriptionFor(p, similar.length),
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

  // "Similar Products" = same-salt substitutes only. With none, the page says
  // "no similar products"; nothing else is padded in.
  const similar = await loadSimilar(p);
  // Link to the generic's price-comparison page when one exists.
  const saltGroup = similar.length ? await getSaltGroup(saltSlug(parseSalt(p.salt, p.dosage).key)) : null;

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
        saltPage={saltGroup ? { href: saltHref(saltGroup.slug), label: saltGroup.label, brands: saltGroup.products.length } : undefined}
      />
    </>
  );
}
