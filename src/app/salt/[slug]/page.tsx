import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import JsonLd from "@/components/JsonLd";
import { productHref } from "@/lib/links";
import { SITE_URL, clip, pageMetadata, type ApiProduct } from "@/lib/seo";
import { saltHref, strengthLabel } from "@/lib/salt";
import { cheapest, getSaltGroup, type SaltGroup } from "@/lib/saltPages";

// Rendered on first request, cached and refreshed hourly with live prices (ISR).
export const revalidate = 3600;
export function generateStaticParams() {
  return [];
}

type Props = { params: Promise<{ slug: string }> };

const rupees = (n?: number) => `₹${(n ?? 0).toLocaleString("en-IN")}`;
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

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8">
      <JsonLd data={jsonLd} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-600">Home</Link>
        <span>/</span>
        <Link href="/salt" className="hover:text-emerald-600">Medicines by Salt</Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300">{g.label}</span>
      </nav>

      <header className="mb-8">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{name} Price in India</h1>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl">
          Compare {brandCount(g)} brands of {g.label}
          {strengths.length ? ` available in ${strengths.join(", ")}` : ""}.
          {low ? ` Prices start at ${rupees(low.price)} (${low.name}).` : ""} Every brand below contains the same
          active ingredient{g.key.includes("+") ? "s" : ""}; they differ in manufacturer, pack size and price.
          {needsRx ? " This is a prescription medicine, dispensed after our pharmacists verify your prescription." : ""}
        </p>
      </header>

      {g.strengths.map((s) => {
        const title = s.strength ? `${g.label} ${strengthLabel(s.strength)}` : `${g.label} – other strengths`;
        const lowest = cheapest(s.products);
        return (
          <section key={s.strength || "other"} className="mb-10">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">
              {title} price <span className="text-sm font-medium text-gray-500">({s.products.length} brand{s.products.length > 1 ? "s" : ""})</span>
            </h2>
            <div className="overflow-x-auto rounded-xl border border-gray-200 dark:border-gray-800">
              <table className="w-full text-sm">
                <thead className="bg-gray-50 dark:bg-gray-900 text-left text-xs uppercase tracking-wide text-gray-500">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Brand</th>
                    <th className="px-4 py-3 font-semibold hidden sm:table-cell">Manufacturer</th>
                    <th className="px-4 py-3 font-semibold hidden md:table-cell">Pack</th>
                    <th className="px-4 py-3 font-semibold text-right">Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100 dark:divide-gray-800">
                  {s.products.map((p: ApiProduct) => (
                    <tr key={p._id} className="hover:bg-emerald-50/40 dark:hover:bg-emerald-950/20">
                      <td className="px-4 py-3">
                        <Link href={productHref(p)} className="font-semibold text-gray-900 dark:text-white hover:text-emerald-600">
                          {p.name}
                        </Link>
                        {lowest && p._id === lowest._id && s.products.length > 1 && (
                          <span className="ml-2 align-middle text-[10px] font-bold uppercase bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-1.5 py-0.5 rounded">
                            Lowest price
                          </span>
                        )}
                        <span className="block sm:hidden text-xs text-gray-500 mt-0.5">{p.manufacturer}</span>
                      </td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400 hidden sm:table-cell">{p.manufacturer}</td>
                      <td className="px-4 py-3 text-gray-600 dark:text-gray-400 hidden md:table-cell">
                        {p.packSize && !/^n\/?a$/i.test(p.packSize.trim()) ? p.packSize : "–"}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {(p.price ?? 0) > 0 ? (
                          <>
                            <span className="font-bold text-emerald-700 dark:text-emerald-400">{rupees(p.price)}</span>
                            {(p.regularPrice ?? 0) > (p.price ?? 0) && (
                              <span className="block text-xs text-gray-400 line-through">{rupees(p.regularPrice)}</span>
                            )}
                          </>
                        ) : (
                          <span className="text-gray-400">On request</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        );
      })}

      <section className="mt-12 border-t border-gray-100 dark:border-gray-800 pt-8">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Frequently asked questions</h2>
        <div className="space-y-4">
          {faqs.map((f) => (
            <div key={f.q}>
              <h3 className="font-semibold text-gray-900 dark:text-white text-sm">{f.q}</h3>
              <p className="mt-1 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{f.a}</p>
            </div>
          ))}
        </div>
        <p className="mt-6 text-xs text-gray-500">
          Prices are for the full pack as listed and are updated regularly. This page compares products; it is not
          medical advice.
        </p>
      </section>

      <p className="mt-8 text-sm">
        <Link href="/salt" className="text-emerald-600 hover:underline font-semibold">Browse all medicines by salt →</Link>
      </p>
    </div>
  );
}
