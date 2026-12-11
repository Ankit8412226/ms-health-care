import type { Metadata } from "next";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import DetailPage from "@/components/pages/DetailPage";
import { parseSalt, rankBySalt, saltHref, saltLabel, saltSlug } from "@/lib/salt";
import { getSaltGroup } from "@/lib/saltPages";
import { manufacturerHref, manufacturerOf } from "@/lib/manufacturers";
import JsonLd from "@/components/JsonLd";
import { mapApiProduct } from "@/lib/products";
import { categoryHref, productHref } from "@/lib/links";
import { buildProductContent, describesProduct } from "@/lib/productContent";
import { isOncoSaltKey } from "@/lib/conditions";
import { SITE_URL, clip, getProduct, getProductPage, pageMetadata, type ApiProduct } from "@/lib/seo";

// Refreshed hourly (ISR). The 100 most popular products are rendered at build
// time so their first visit (and Googlebot's) is served from cache instead of
// waiting ~2s for a cold render; the rest render on first request.
export const revalidate = 3600;
export async function generateStaticParams() {
  const { data } = await getProductPage({ limit: 100, sort: "popular" });
  return data.filter((p) => p.slug).map((p) => ({ slug: p.slug! }));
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

// Titles stay within ~60 characters (before " | Onco Life India") so search
// results show them whole: the longest variant that fits wins. They target
// "<brand> price", "<brand> uses", "<brand> substitute"; the salt goes in
// when there is room, and always in the description.
const TITLE_MAX = 60;
// Added by the root layout's title template.
const BRAND_SUFFIX = " | Onco Life India";

/**
 * Most keyword-rich title that fits in ~60 characters (what Google shows).
 * The brand suffix is kept only when it still fits; otherwise the title is
 * absolute — Google shows the site name above the result anyway, and the
 * "price in India" wording is what people search.
 */
function titleFor(p: ApiProduct, substitutes: number): { text: string; absolute: boolean } {
  const salt = saltLabel(p.salt, p.dosage);
  const showSalt = salt && !p.name.toLowerCase().includes(salt.toLowerCase());
  const tail = substitutes > 0 ? "Substitutes" : "Side Effects";
  const options = [
    showSalt ? `${p.name} (${salt}) – Price in India, Uses & ${tail}` : "",
    `${p.name} – Price in India, Uses & ${tail}`,
    `${p.name} – Price in India & Uses`,
    `${p.name} – Price & Uses`,
  ].filter(Boolean);
  const text = options.find((t) => t.length <= TITLE_MAX) ?? p.name;
  return { text, absolute: text.length + BRAND_SUFFIX.length > TITLE_MAX };
}

const inr = (n: number) => `₹${n.toLocaleString("en-IN")}`;

// Leads with what makes people click: price, saving on MRP, COD, free
// delivery. All of it is true for every order (see backend DELIVERY rules).
function descriptionFor(p: ApiProduct, substitutes: number) {
  const salt = saltLabel(p.salt, p.dosage);
  const { strength } = parseSalt(p.salt, p.dosage);
  const composition = [salt, strength.replace(/\+/g, " + ")].filter(Boolean).join(" ");
  const price = p.price ?? 0;
  const mrp = p.regularPrice ?? 0;
  const save = mrp > price && price > 0 ? Math.floor(((mrp - price) / mrp) * 100) : 0;
  const priceText = price > 0 ? ` at ${inr(price)}${save >= 5 ? ` (${save}% off MRP)` : ""}` : "";
  const subs = substitutes > 0 ? ` Compare ${substitutes} same-salt substitute${substitutes > 1 ? "s" : ""}.` : "";
  return clip(
    `Buy ${p.name}${composition ? ` (${composition})` : ""} online${priceText}. ` +
      `✓ 100% genuine ✓ Cash on Delivery ✓ Free delivery above ₹1,100.${subs} ${describesProduct(p) ? p.shortDescription || "" : ""}`
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = await loadProduct((await params).slug);
  if (!p) return { title: "Product not found", robots: { index: false } };
  const similar = await loadSimilar(p);
  const title = titleFor(p, similar.length);
  const meta = pageMetadata({
    title: title.text,
    description: descriptionFor(p, similar.length),
    path: productHref(p),
    image: p.image || undefined,
  });
  return title.absolute ? { ...meta, title: { absolute: title.text } } : meta;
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
  const maker = await manufacturerOf(p);

  const content = buildProductContent(p);
  const onco = isOncoSaltKey(parseSalt(p.salt, p.dosage).key);
  const url = `${SITE_URL}${productHref(p)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Product",
      "@id": `${url}#product`,
      name: p.name,
      description: clip(content.description.join(" "), 500),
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
        // The catalogue has no stock field: every listed product with a price
        // can be ordered (stock is confirmed by the pharmacist before dispatch).
        availability: (p.price ?? 0) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
        seller: { "@id": `${SITE_URL}/#organization` },
        // Prepaid delivery as charged by the backend (orderController DELIVERY):
        // free at ₹1,100+, else ₹49. COD carries a separate ₹99 fee.
        shippingDetails: {
          "@type": "OfferShippingDetails",
          shippingRate: { "@type": "MonetaryAmount", value: (p.price ?? 0) >= 1100 ? 0 : 49, currency: "INR" },
          shippingDestination: { "@type": "DefinedRegion", addressCountry: "IN" },
        },
        // From the Refund & Returns page: damaged, defective or wrong items,
        // reported within 48 hours of delivery.
        hasMerchantReturnPolicy: {
          "@type": "MerchantReturnPolicy",
          applicableCountry: "IN",
          returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
          merchantReturnDays: 2,
          merchantReturnLink: `${SITE_URL}/refund-returns`,
        },
      },
      // No aggregateRating: current ratings come from seeded sample reviews
      // (backend/src/seedReviews.js). Marking those up violates Google's
      // review-snippet policy. Add it back once ratings come only from real
      // verified orders.
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        // Cancer medicines sit under the Onco Medicines hub; everything else under Shop.
        onco
          ? { "@type": "ListItem", position: 2, name: "Onco Medicines", item: `${SITE_URL}/onco-medicines` }
          : { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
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
        manufacturerPage={maker ? manufacturerHref(maker.slug) : undefined}
        content={content}
        onco={onco}
      />
    </>
  );
}
