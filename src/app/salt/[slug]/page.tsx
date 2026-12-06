import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import JsonLd from "@/components/JsonLd";
import PageHero from "@/components/seo/PageHero";
import PriceList, { rupees } from "@/components/seo/PriceList";
import Faq from "@/components/seo/Faq";
import HelpCard from "@/components/seo/HelpCard";
import { productHref } from "@/lib/links";
import { SITE_URL, clip, pageMetadata } from "@/lib/seo";
import { manufacturerHref, manufacturerOf } from "@/lib/manufacturers";
import { saltHref, strengthLabel } from "@/lib/salt";
import { cheapest, getSaltGroup, type SaltGroup } from "@/lib/saltPages";
import { conditionHref, conditionsForSalt } from "@/lib/conditions";

// Rendered on first request, cached and refreshed hourly with live prices (ISR).
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

/** Units in a pack: "10 TABLETS IN A STRIP" → 10, "30 strips of 10 tablets" → 300. */
function packUnits(pack?: string): number | null {
  const t = (pack || "").toLowerCase();
  const nested = t.match(/(\d+)\s*(?:strips?|boxes?|packs?)\s*(?:of|x)\s*(\d+)/);
  if (nested) return Number(nested[1]) * Number(nested[2]);
  const m = t.match(/(\d+(?:\.\d+)?)\s*(?:tablets?|tab|capsules?|cap|vials?|ampoules?|pfs|syringes?|sachets?|injections?|ml)\b/);
  return m ? Number(m[1]) : null;
}

const samePack = (list: { packSize?: string }[]) => {
  const units = list.map((p) => packUnits(p.packSize));
  return units.length > 1 && units.every((u) => u !== null && u === units[0]);
};

const brandCount = (g: SaltGroup) => g.products.length;
const strengthList = (g: SaltGroup) => g.strengths.map((s) => strengthLabel(s.strength)).filter(Boolean);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const g = await getSaltGroup(decodeURIComponent((await params).slug));
  if (!g) return { title: "Not found", robots: { index: false } };
  const low = cheapest(g.products);
  const strengths = strengthList(g);
  return pageMetadata({
    // e.g. "Imatinib Price in India – 18 Brands Compared"
    title: `${g.label} Price in India – ${brandCount(g)} Brands Compared`,
    description: clip(
      `Compare ${brandCount(g)} ${g.label}${g.form ? ` ${g.form.toLowerCase()}` : ""} brands in India` +
        `${strengths.length ? ` (${strengths.slice(0, 3).join(", ")})` : ""}` +
        `${low ? `, from ${rupees(low.price)}` : ""}. ✓ Cheapest substitute ✓ Cash on Delivery ✓ Free delivery above ₹1,100.`
    ),
    path: saltHref(g.slug),
  });
}

export default async function Page({ params }: Props) {
  const g = await getSaltGroup(decodeURIComponent((await params).slug));
  if (!g) notFound();

  const name = `${g.label}${g.form ? ` ${g.form}` : ""}`;
  const low = cheapest(g.products);
  const strengths = strengthList(g);
  const needsRx = g.products.some((p) => p.prescriptionRequired);

  // Questions answered straight from the catalogue, no medical claims.
  const faqs: { q: string; a: string }[] = [
    ...g.strengths
      .filter((s) => s.strength && cheapest(s.products))
      .slice(0, 4)
      .map((s) => {
        const priced = s.products.filter((p) => (p.price ?? 0) > 0);
        const lo = priced[0];
        const hi = priced[priced.length - 1];
        const label = `${g.label} ${strengthLabel(s.strength)}`;
        return {
          q: `What is the price of ${label} in India?`,
          a:
            priced.length > 1
              ? `${label} is available from ${rupees(lo.price)} (${lo.name}) to ${rupees(hi.price)} (${hi.name}) across ${priced.length} brands on Onco Life India.`
              : `${lo.name} (${label}) is available for ${rupees(lo.price)} on Onco Life India.`,
        };
      }),
    ...(low
      ? [{
          q: `Which is the cheapest ${g.label} brand?`,
          a: `${low.name} at ${rupees(low.price)} is currently the lowest priced ${g.label} brand in our catalogue. Compare the same strength when switching brands, and check with your doctor first.`,
        }]
      : []),
    {
      q: `Are all ${g.label} brands the same?`,
      a: `All brands on this page contain the same active ingredient${g.key.includes("+") ? "s" : ""} (${g.label}). They can differ in manufacturer, pack size and price. Use the same strength your doctor prescribed and consult them before changing brands.`,
    },
    {
      q: `Do I need a prescription to buy ${g.label}?`,
      a: needsRx
        ? `Yes. ${g.label} is a prescription medicine. You can place the order and upload a valid prescription; it is dispensed after verification by our pharmacists.`
        : `Most ${g.label} products do not need a prescription, but follow your doctor's advice on dose and duration.`,
    },
  ];

  const url = `${SITE_URL}${saltHref(g.slug)}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${name} Price in India`,
      url,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: g.products.length,
        itemListElement: g.strengths.flatMap((s) => s.products).map((p, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}${productHref(p)}`,
          name: p.name,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: { "@type": "Answer", text: f.a },
      })),
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Medicines by Salt", item: `${SITE_URL}/salt` },
        { "@type": "ListItem", position: 3, name: g.label, item: url },
      ],
    },
  ];

  const usedIn = await conditionsForSalt(g.key);
  const priced = (list: typeof g.products) => list.filter((p) => (p.price ?? 0) > 0);
  // Manufacturer pages for the companies that make this salt (internal links).
  const makers = new Map<string, { href: string; name: string }>();
  for (const p of g.products) {
    const m = await manufacturerOf(p);
    if (m && !makers.has(m.slug)) makers.set(m.slug, { href: manufacturerHref(m.slug), name: m.name });
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <JsonLd data={jsonLd} />

      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Medicines by Salt", href: "/salt" }, { label: g.label }]}
        eyebrow="Generic price comparison"
        badge={
          needsRx ? (
            <span className="inline-flex items-center gap-1 text-[11px] font-bold uppercase tracking-widest text-teal-700 dark:text-teal-400 bg-teal-500/10 px-3 py-1 rounded-full">
              <ShieldCheck className="w-3.5 h-3.5" /> Prescription medicine
            </span>
          ) : undefined
        }
        title={`${name} Price in India`}
        intro={
          <>
            Compare {brandCount(g)} brands of {g.label}. Every brand below contains the same active ingredient
            {g.key.includes("+") ? "s" : ""}; they differ only in manufacturer, pack size and price.
          </>
        }
        stats={[
          { label: "Brands", value: String(brandCount(g)) },
          { label: "Lowest price", value: low ? rupees(low.price) : "–" },
          { label: "Strengths", value: strengths.length ? String(strengths.length) : "–" },
          { label: "Manufacturers", value: String(new Set(g.products.map((p) => p.manufacturer)).size) },
        ]}
      >
        {g.strengths.length > 1 && (
          <nav aria-label="Strengths" className="mt-5 flex flex-wrap gap-2">
            {g.strengths.map((s) => (
              <a
                key={s.strength || "other"}
                href={`#s-${(s.strength || "other").replace(/[^a-z0-9]/gi, "")}`}
                className="text-xs font-bold px-3 py-1.5 rounded-full bg-white/80 dark:bg-gray-900/70 border border-emerald-200/60 dark:border-gray-800 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-colors"
              >
                {s.strength ? strengthLabel(s.strength) : "Other"} · {s.products.length}
              </a>
            ))}
          </nav>
        )}
      </PageHero>

      <div className="space-y-6">
        {g.strengths.map((s) => {
          const list = priced(s.products);
          const lo = list[0];
          const hi = list[list.length - 1];
          // Only compare prices when every brand sells the same pack (e.g. all
          // 10-tablet strips); a strip vs a 120-tablet bottle is not a saving.
          const comparable = samePack(list);
          const saving = comparable && lo && hi && hi.price! > lo.price! ? hi.price! - lo.price! : 0;
          const title = s.strength ? `${g.label} ${strengthLabel(s.strength)}` : `${g.label} – other strengths`;
          return (
            <section
              key={s.strength || "other"}
              id={`s-${(s.strength || "other").replace(/[^a-z0-9]/gi, "")}`}
              className="scroll-mt-24 rounded-3xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 overflow-hidden shadow-sm"
            >
              <div className="flex flex-wrap items-end justify-between gap-3 px-5 py-4 border-b border-gray-100 dark:border-gray-800 bg-gray-50/60 dark:bg-gray-900/40">
                <div>
                  <h2 className="text-lg font-black text-gray-900 dark:text-white">{title} price</h2>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {s.products.length} brand{s.products.length > 1 ? "s" : ""}
                    {lo && hi && list.length > 1 ? ` · ${rupees(lo.price)} – ${rupees(hi.price)}` : ""}
                  </p>
                </div>
                {saving > 0 && (
                  <span className="text-xs font-bold text-emerald-800 dark:text-emerald-300 bg-emerald-100/80 dark:bg-emerald-950/50 px-3 py-1.5 rounded-full">
                    Save up to {rupees(saving)} by choosing the lowest-priced brand
                  </span>
                )}
              </div>
              <PriceList
                products={s.products}
                highlightId={comparable && list.length > 1 ? cheapest(s.products)?._id : undefined}
              />
            </section>
          );
        })}
      </div>

      {usedIn.length > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-500 mb-3">{g.label} is used in</h2>
          <div className="flex flex-wrap gap-2">
            {usedIn.map((c) => (
              <Link
                key={c.slug}
                href={conditionHref(c.slug)}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200/70 dark:border-emerald-900 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-600 hover:text-white hover:border-emerald-600 transition-colors"
              >
                {c.name} medicines
              </Link>
            ))}
          </div>
        </section>
      )}

      {makers.size > 0 && (
        <section className="mt-10">
          <h2 className="text-sm font-black uppercase tracking-wider text-gray-500 mb-3">Manufacturers of {g.label}</h2>
          <div className="flex flex-wrap gap-2">
            {[...makers.values()].map((m) => (
              <Link
                key={m.href}
                href={m.href}
                className="text-xs font-semibold px-3 py-1.5 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
              >
                {m.name}
              </Link>
            ))}
          </div>
        </section>
      )}

      <Faq items={faqs} />

      <HelpCard topic={`a ${g.label} brand`} />

      <p className="mt-6 text-xs text-gray-500 leading-relaxed">
        Prices are for the full pack as listed and are refreshed regularly. This page compares products and is not
        medical advice; use the strength your doctor prescribed.{" "}
        <Link href="/salt" className="text-emerald-600 hover:underline font-semibold">Browse all salts →</Link>
      </p>
    </div>
  );
}
