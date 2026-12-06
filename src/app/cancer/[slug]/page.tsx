import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import ProductCard from "@/components/ProductCard";
import PageHero from "@/components/seo/PageHero";
import Faq from "@/components/seo/Faq";
import HelpCard from "@/components/seo/HelpCard";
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
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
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
          <nav aria-label="Medicine groups" className="mt-5 flex flex-wrap gap-2">
            {c.sections.map((s, i) => (
              <a
                key={s.title}
                href={`#g-${i}`}
                className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/80 dark:bg-gray-900/70 border border-emerald-200/60 dark:border-gray-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-colors"
              >
                {s.title}
              </a>
            ))}
          </nav>
        )}
      </PageHero>

      {c.intro.length > 1 && (
        <div className="mb-8 space-y-3 text-sm sm:text-[15px] text-gray-600 dark:text-gray-300 leading-relaxed max-w-3xl">
          {c.intro.slice(1).map((t) => <p key={t}>{t}</p>)}
        </div>
      )}

      <div className="space-y-6">
        {c.sections.map((s, i) => (
          <section
            key={s.title}
            id={`g-${i}`}
            className="scroll-mt-24 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 overflow-hidden shadow-sm"
          >
            <div className="px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-900/40">
              <h2 className="text-lg font-black text-gray-900 dark:text-white">{s.title}</h2>
              <p className="text-xs sm:text-sm text-gray-500 mt-0.5">{s.note}</p>
            </div>
            <ul className="divide-y divide-gray-100 dark:divide-gray-800/70">
              {s.entries.map((e) => {
                const lo = cheapest(e.products);
                return (
                  <li key={e.key}>
                    <Link
                      href={entryHref(e)}
                      className="group flex items-center gap-4 px-5 py-3.5 hover:bg-gray-50/80 dark:hover:bg-gray-900/40 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="font-bold text-sm sm:text-[15px] text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                          {e.label}
                          {e.form && <span className="font-medium text-gray-500"> · {e.form}</span>}
                        </div>
                        <div className="mt-0.5 text-xs text-gray-500 truncate">
                          {e.products.slice(0, 4).map((p) => p.name).join(", ")}
                          {e.products.length > 4 ? ` +${e.products.length - 4} more` : ""}
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        {lo ? (
                          <>
                            <div className="text-[10px] uppercase tracking-wider text-gray-400 font-bold">from</div>
                            <div className="font-black text-gray-900 dark:text-white">{rupees(lo.price)}</div>
                          </>
                        ) : (
                          <span className="text-xs text-gray-400">On request</span>
                        )}
                      </div>
                      <span className="hidden sm:inline-flex text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-lg whitespace-nowrap">
                        {e.products.length} brand{e.products.length > 1 ? "s" : ""}
                      </span>
                      <ArrowRight className="hidden sm:block w-4 h-4 text-gray-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
                    </Link>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>

      {featured.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-black text-gray-900 dark:text-white mb-4">Lowest-priced brands</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
            {featured.map((p) => (
              <ProductCard key={p._id} product={mapApiProduct(p as unknown as Record<string, unknown>)} />
            ))}
          </div>
        </section>
      )}

      <Faq items={faqs} />

      {others.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-500 mb-3">Other cancer types</h2>
          <div className="flex flex-wrap gap-2">
            {others.map((o) => (
              <Link
                key={o.slug}
                href={conditionHref(o.slug)}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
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
