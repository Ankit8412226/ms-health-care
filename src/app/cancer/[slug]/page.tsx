import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import PageHero from "@/components/seo/PageHero";
import Faq from "@/components/seo/Faq";
import HelpCard from "@/components/seo/HelpCard";
import InfoCard from "@/components/seo/InfoCard";
import { rupees } from "@/components/seo/PriceList";
import { mapApiProduct } from "@/lib/products";
import { productHref } from "@/lib/links";
import { SITE_URL, clip, pageMetadata } from "@/lib/seo";
import { saltHref } from "@/lib/salt";
import { cheapest } from "@/lib/saltPages";
import { conditionHref, getCondition, getConditions, type ResolvedCondition, type SaltEntry } from "@/lib/conditions";

// Rendered on first request, cached and refreshed hourly with live prices (ISR).
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

const titleOf = (c: ResolvedCondition) => c.title ?? `${c.name} Medicines – Price in India`;
const saltCount = (c: ResolvedCondition) => new Set(c.sections.flatMap((s) => s.entries.map((e) => e.key))).size;
const entryHref = (e: SaltEntry) => (e.saltSlug ? saltHref(e.saltSlug) : productHref(e.products[0]));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const c = await getCondition((await params).slug);
  if (!c) return { title: "Not found", robots: { index: false } };
  const names = [...new Set(c.sections.flatMap((s) => s.entries.map((e) => e.label)))].slice(0, 4);
  return pageMetadata({
    title: titleOf(c),
    description: clip(
      `Compare prices of ${saltCount(c)} ${c.name.toLowerCase()} medicines in India – ${names.join(", ")} & more. ` +
        `✓ Genuine brands ✓ Cash on Delivery ✓ Free delivery above ₹1,100.`
    ),
    path: conditionHref(c.slug),
  });
}

export default async function Page({ params }: Props) {
  const c = await getCondition((await params).slug);
  if (!c) notFound();

  const low = cheapest(c.products);
  const others = (await getConditions()).filter((o) => o.slug !== c.slug);
  // One brand per salt (the cheapest), in page order, for the product grid.
  const featured = [...new Map(c.sections.flatMap((s) => s.entries).map((e) => [e.key, e.products[0]])).values()]
    .filter((p) => (p.price ?? 0) > 0)
    .slice(0, 8);
  const needsRx = c.products.some((p) => p.prescriptionRequired);

  const faqs = [
    {
      q: `Which medicines are used for ${c.name.toLowerCase()}?`,
      a:
        c.sections.map((s) => `${s.title}: ${[...new Set(s.entries.map((e) => e.label))].join(", ")}`).join(". ") +
        ". Your oncologist chooses the medicines based on the type, stage and test results of the cancer.",
    },
    ...(low
      ? [{
          q: `What is the price of ${c.name.toLowerCase()} medicines in India?`,
          a: `Prices depend on the medicine, strength and pack. On Onco Life India they start from ${rupees(low.price)} (${low.name}). Open any medicine above to compare all its brands and prices.`,
        }]
      : []),
    {
      q: `Do I need a prescription to buy ${c.name.toLowerCase()} medicines?`,
      a: needsRx
        ? "Yes, most of these are prescription medicines. Place your order and upload a valid prescription; our pharmacists verify it before dispatch."
        : "Follow your doctor's advice on which medicine to take and for how long.",
    },
    {
      q: "Is Cash on Delivery available?",
      a: "Yes. Cash on Delivery is available (a ₹99 COD fee applies), and delivery is free on prepaid orders above ₹1,100.",
    },
  ];

  const url = `${SITE_URL}${conditionHref(c.slug)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${c.name} Medicines`,
      url,
      about: { "@type": "MedicalCondition", name: c.name },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: [...new Map(c.sections.flatMap((s) => s.entries).map((e) => [e.key, e])).values()].map((e, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}${entryHref(e)}`,
          name: e.label,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Cancer Medicines", item: `${SITE_URL}/cancer` },
        { "@type": "ListItem", position: 3, name: c.name, item: url },
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <JsonLd data={jsonLd} />

      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Cancer Medicines", href: "/cancer" }, { label: c.name }]}
        eyebrow="Medicines by cancer type"
        title={`${c.name} Medicines`}
        intro={c.intro[0]}
        stats={[
          { label: "Medicines", value: String(saltCount(c)) },
          { label: "Brands", value: String(c.products.length) },
          { label: "Starting from", value: low ? rupees(low.price) : "–" },
          { label: "Payment", value: "COD & Online" },
        ]}
      >
        {c.sections.length > 1 && (
          <nav aria-label="Medicine groups" className="mt-4 flex flex-wrap gap-2">
            {c.sections.map((s, i) => (
              <a
                key={s.title}
                href={`#g-${i}`}
                className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
              >
                {s.title}
              </a>
            ))}
          </nav>
        )}
      </PageHero>

      {c.intro.length > 1 && (
        <div className="-mt-4 mb-10 space-y-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl">
          {c.intro.slice(1).map((t) => <p key={t}>{t}</p>)}
        </div>
      )}

      <div className="space-y-12">
        {c.sections.map((s, i) => (
          <section key={s.title} id={`g-${i}`} className="scroll-mt-24">
            <div className="mb-4">
              <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
                {s.title}
                <span className="ml-2 text-sm font-semibold text-gray-400">({s.entries.length})</span>
              </h2>
              <p className="mt-1 text-sm text-gray-500">{s.note}</p>
            </div>
            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {s.entries.map((e) => {
                const lo = cheapest(e.products);
                return (
                  <li key={e.key}>
                    <InfoCard
                      href={entryHref(e)}
                      label={e.form || "Medicine"}
                      title={e.label}
                      sub={`${e.products.length} brand${e.products.length > 1 ? "s" : ""}`}
                      description={
                        e.products.slice(0, 3).map((p) => p.name).join(", ") +
                        (e.products.length > 3 ? ` +${e.products.length - 3} more` : "")
                      }
                      priceLabel={lo ? "from" : undefined}
                      price={lo ? rupees(lo.price) : undefined}
                    />
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {featured.length > 0 && (
        <section className="mt-14">
          <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white mb-4">Lowest-priced brands</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featured.map((p) => (
              <ProductCard key={p._id} product={mapApiProduct(p as unknown as Record<string, unknown>)} />
            ))}
          </div>
        </section>
      )}

      <Faq items={faqs} />

      {others.length > 0 && (
        <section className="mt-14 border-t border-gray-100 dark:border-gray-800 pt-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Browse other cancer types</h2>
          <div className="flex flex-wrap gap-2">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={conditionHref(o.slug)}
                className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
              >
                {o.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <HelpCard topic={`${c.name.toLowerCase()} medicines`} />

      <p className="mt-6 text-xs text-gray-500 leading-relaxed">
        This page lists the medicines we stock that are used in the treatment of {c.name.toLowerCase()}, grouped by
        how they work. It is not medical advice: the right medicine and dose depend on the type, stage and test
        results of your cancer, and only your oncologist can decide. Prices are for the full pack as listed.{" "}
        <Link href="/cancer" className="text-emerald-600 hover:underline font-semibold">All cancer types →</Link>
      </p>
    </div>
  );
}
