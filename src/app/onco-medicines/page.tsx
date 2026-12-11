import Link from "next/link";
import JsonLd from "@/components/JsonLd";
import PageHero from "@/components/seo/PageHero";
import Faq from "@/components/seo/Faq";
import HelpCard from "@/components/seo/HelpCard";
import { rupees } from "@/components/seo/PriceList";
import { productHref } from "@/lib/links";
import { SITE_URL, pageMetadata } from "@/lib/seo";
import { saltHref } from "@/lib/salt";
import { cheapest } from "@/lib/saltPages";
import { conditionHref, getConditions, specMatches, type ResolvedCondition, type SaltEntry } from "@/lib/conditions";

/**
 * Pillar page for "onco medicine(s)": every cancer medicine we stock, grouped
 * by type of treatment, with live "from" prices. The home page and /cancer
 * also mention the phrase; this page is the one that answers it in full
 * (what they are, types, price list, how to order) and links down to every
 * salt and cancer-type page.
 */
export const revalidate = 3600;

const PATH = "/onco-medicines";

const meta = pageMetadata({
  title: "Onco Medicines Price List in India | Onco Life India",
  description:
    "Price list of onco (cancer) medicines in India: chemotherapy, targeted, hormone and supportive medicines. Compare genuine brands. ✓ Cash on Delivery ✓ Free delivery above ₹1,100.",
  path: PATH,
});
// Full title is already ~52 characters; skip the layout's " | Onco Life India" template.
export const metadata = { ...meta, title: { absolute: meta.title as string } };

type TypeId = "targeted" | "chemo" | "hormone" | "supportive";

const TYPES: { id: TypeId; title: string; about: string }[] = [
  {
    id: "targeted",
    title: "Targeted therapy & immunotherapy",
    about:
      "Targeted medicines act on specific proteins or gene changes that help cancer cells grow – for example EGFR, ALK, BCR-ABL, HER2, PARP or VEGF. Many are tablets or capsules taken at home; others (monoclonal antibodies) are given as injections, and many are used only when tests show the cancer has the matching target. This group also includes immune-based treatments such as immunomodulatory drugs (for myeloma) and BCG (for bladder cancer).",
  },
  {
    id: "chemo",
    title: "Chemotherapy",
    about:
      "Chemotherapy medicines kill fast-dividing cells or stop them from dividing. They are usually given in cycles, often as infusions in a hospital or day-care centre, and sometimes as tablets. Oncologists frequently combine two or more chemotherapy medicines, or combine them with targeted therapy.",
  },
  {
    id: "hormone",
    title: "Hormone therapy",
    about:
      "Some cancers, such as many breast and prostate cancers, grow in response to hormones. Hormone therapy blocks these hormones or lowers their levels. These medicines are usually taken for months or years.",
  },
  {
    id: "supportive",
    title: "Supportive care",
    about:
      "Supportive medicines do not treat the cancer itself. They prevent or manage side effects of treatment – nausea and vomiting, low white blood cells, anaemia – protect bones when cancer has spread to them, or are given alongside chemotherapy (such as steroids and leucovorin).",
  },
];

/**
 * Salts in sections that mix treatment types (the leukaemia and bladder
 * sections): classified individually. Specs as in conditionsData.
 */
const SALT_TYPE: [string, TypeId][] = [
  ...["imatinib", "dasatinib", "nilotinib", "bosutinib", "ibrutinib", "acalabrutinib", "venetoclax", "rituximab", "bacillus calmette guerin"].map(
    (s) => [s, "targeted"] as [string, TypeId]
  ),
  ...["hydroxyurea", "chlorambucil", "bendamustine", "fludarabine", "cladribine", "mitomycin"].map((s) => [s, "chemo"] as [string, TypeId]),
  // Listed in chemotherapy sections because they are given with chemotherapy,
  // but they are not chemotherapy themselves.
  ...["dexamethasone", "leucovorin"].map((s) => [s, "supportive"] as [string, TypeId]),
];
const saltType = (key: string) => SALT_TYPE.find(([spec]) => specMatches(spec, key))?.[1] ?? null;

/** Which treatment type a cancer-page section belongs to (by its title). */
function typeOf(condition: ResolvedCondition, sectionTitle: string): TypeId | null {
  const t = sectionTitle.toLowerCase();
  if (condition.slug === "chemotherapy-side-effects") return "supportive";
  if (/supportive|bone health|stem cell|nausea|neutropenia|anaemia/.test(t)) return "supportive";
  if (/hormone|androgen|somatostatin/.test(t)) return "hormone";
  if (/targeted|inhibitor|anti-angiogenic|antibody|immunomodulatory|immunotherapy/.test(t)) return "targeted";
  if (/chemo|\(aml\)|\(all\)/.test(t)) return "chemo";
  return null;
}

type Row = { entry: SaltEntry; cancers: { slug: string; short: string }[] };

const entryHref = (e: SaltEntry) => (e.saltSlug ? saltHref(e.saltSlug) : productHref(e.products[0]));

export default async function Page() {
  const conditions = await getConditions();

  // One row per salt. Its type: the per-salt override, else the highest-ranked
  // (TYPES order) type of any section it is listed under. Salts in sections
  // with no type are left out rather than guessed.
  const rank = (id: TypeId) => TYPES.findIndex((t) => t.id === id);
  const rows = new Map<string, Row & { type: TypeId }>();
  for (const c of conditions) {
    for (const s of c.sections) {
      for (const e of s.entries) {
        const type = saltType(e.key) ?? typeOf(c, s.title);
        if (!type) continue;
        const row = rows.get(e.key);
        if (!row) rows.set(e.key, { entry: e, cancers: [], type });
        else if (!saltType(e.key) && rank(type) < rank(row.type)) row.type = type;
      }
    }
  }
  for (const c of conditions) {
    if (c.slug === "chemotherapy-side-effects") continue;
    for (const s of c.sections) {
      for (const e of s.entries) {
        const row = rows.get(e.key);
        if (row && !row.cancers.some((x) => x.slug === c.slug)) row.cancers.push({ slug: c.slug, short: c.short });
      }
    }
  }

  const groups = TYPES.map((t) => ({
    ...t,
    rows: [...rows.values()]
      .filter((r) => r.type === t.id)
      .sort((a, b) => b.entry.products.length - a.entry.products.length || a.entry.label.localeCompare(b.entry.label)),
  })).filter((g) => g.rows.length > 0);

  const all = groups.flatMap((g) => g.rows);
  const brands = new Set(all.flatMap((r) => r.entry.products.map((p) => p._id))).size;
  const cancerTypes = conditions.filter((c) => c.slug !== "chemotherapy-side-effects");
  const supportPage = conditions.find((c) => c.slug === "chemotherapy-side-effects");
  const needsRx = all.some((r) => r.entry.products.some((p) => p.prescriptionRequired));
  const top = [...all].sort((a, b) => b.entry.products.length - a.entry.products.length).slice(0, 6).map((r) => r.entry.label);

  const faqs = [
    {
      q: "What are onco medicines?",
      a: "Onco (oncology) medicines are medicines used to treat cancer. They include chemotherapy, targeted therapy, immunomodulators and hormone therapy, along with supportive medicines that manage side effects such as nausea, low blood counts and anaemia. Most are prescription medicines and are taken only as advised by an oncologist.",
    },
    {
      q: "Which onco medicines are available on Onco Life India?",
      a: `We list ${all.length} onco medicines (${brands.toLocaleString("en-IN")} brands), including ${top.join(", ")}. The tables above show each medicine with the number of brands and the lowest current price.`,
    },
    {
      q: "Why do prices differ between brands of the same medicine?",
      a: "Different companies make the same active ingredient and set their own prices, and pack sizes differ. Open a medicine to compare all its brands by strength. Brands of the same salt contain the same active ingredient, but always check with your oncologist before switching brands.",
    },
    {
      q: "Do I need a prescription to buy onco medicines online?",
      a: needsRx
        ? "Yes, most onco medicines are prescription-only. Upload a valid prescription when you order; our pharmacists check it before the order is dispatched."
        : "Follow your doctor's advice on which medicine to take and for how long.",
    },
    {
      q: "Is Cash on Delivery available for cancer medicines?",
      a: "Yes. Cash on Delivery is available across India (a ₹99 COD fee applies). Delivery is free on prepaid orders above ₹1,100; below that a ₹49 delivery charge applies.",
    },
    {
      q: "Can I return onco medicines?",
      a: "Damaged, defective or wrongly delivered medicines can be replaced or refunded if you contact us within 48 hours of delivery with your order ID and a photo. See our Refund & Returns policy for details.",
    },
  ];

  const url = `${SITE_URL}${PATH}`;
  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Onco Medicines",
      url,
      about: { "@type": "MedicalSpecialty", name: "Oncology" },
      mainEntity: {
        "@type": "ItemList",
        itemListElement: all.map((r, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: `${SITE_URL}${entryHref(r.entry)}`,
          name: r.entry.label,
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
        { "@type": "ListItem", position: 2, name: "Onco Medicines", item: url },
      ],
    },
  ];

  const chip =
    "inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors";

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <JsonLd data={jsonLd} />

      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Onco Medicines" }]}
        eyebrow="Oncology pharmacy"
        title="Onco Medicines – Price List in India"
        intro="Onco (oncology) medicines are the medicines used to treat cancer – chemotherapy, targeted therapy, hormone therapy and the supportive medicines that manage treatment side effects. Below is every onco medicine we stock, grouped by type, with the number of brands and the lowest current price. Open any medicine to compare all its brands and strengths."
        stats={[
          { label: "Onco medicines", value: String(all.length) },
          { label: "Brands", value: brands.toLocaleString("en-IN") },
          { label: "Cancer types", value: String(cancerTypes.length) },
          { label: "Payment", value: "COD & Online" },
        ]}
      >
        <nav aria-label="Medicine types" className="mt-4 flex flex-wrap gap-2">
          {groups.map((g) => (
            <a key={g.id} href={`#${g.id}`} className={chip}>
              {g.title} ({g.rows.length})
            </a>
          ))}
          <a href="#by-cancer" className={chip}>By cancer type</a>
          <a href="#how-to-order" className={chip}>How to order</a>
        </nav>
      </PageHero>

      <div className="space-y-12">
        {groups.map((g) => (
          <section key={g.id} id={g.id} className="scroll-mt-24">
            <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">
              {g.title} – price list
              <span className="ml-2 text-sm font-semibold text-gray-400">({g.rows.length})</span>
            </h2>
            <p className="mt-1 mb-4 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl">{g.about}</p>

            <div className="rounded-2xl border border-gray-100 dark:border-gray-800 overflow-hidden bg-white dark:bg-gray-950">
              <ul className="divide-y divide-gray-100 dark:divide-gray-800/70">
                {g.rows.map(({ entry: e, cancers }) => {
                  const lo = cheapest(e.products);
                  return (
                    <li key={e.key} className="flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3">
                      <div className="flex-1 min-w-0">
                        <Link href={entryHref(e)} className="font-bold text-sm text-gray-900 dark:text-white hover:text-emerald-600">
                          {e.label}
                        </Link>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {[e.form, `${e.products.length} brand${e.products.length > 1 ? "s" : ""}`].filter(Boolean).join(" · ")}
                          {cancers.length > 0 && (
                            <>
                              {" · "}
                              {cancers.slice(0, 3).map((c, i) => (
                                <span key={c.slug}>
                                  {i > 0 && ", "}
                                  <Link href={conditionHref(c.slug)} className="hover:text-emerald-600 hover:underline">
                                    {c.short}
                                  </Link>
                                </span>
                              ))}
                              {cancers.length > 3 && ` +${cancers.length - 3}`}
                            </>
                          )}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        {lo ? (
                          <>
                            <span className="block text-[10px] uppercase tracking-wide text-gray-400">from</span>
                            <span className="font-black text-sm text-gray-900 dark:text-white">{rupees(lo.price)}</span>
                          </>
                        ) : (
                          <span className="text-xs text-gray-400">Price on request</span>
                        )}
                      </div>
                    </li>
                  );
                })}
              </ul>
            </div>
          </section>
        ))}
      </div>

      <section id="by-cancer" className="mt-14 scroll-mt-24">
        <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">Onco medicines by cancer type</h2>
        <p className="mt-1 mb-4 text-sm text-gray-600 dark:text-gray-400">
          See the medicines used for a specific cancer, grouped by how they work.
        </p>
        <div className="flex flex-wrap gap-2">
          {cancerTypes.map((c) => (
            <Link key={c.slug} href={conditionHref(c.slug)} className={chip}>
              {c.name}
            </Link>
          ))}
          {supportPage && (
            <Link href={conditionHref(supportPage.slug)} className={chip}>
              {supportPage.name}
            </Link>
          )}
        </div>
      </section>

      <section id="how-to-order" className="mt-14 scroll-mt-24">
        <h2 className="text-lg sm:text-xl font-black text-gray-900 dark:text-white">How to order onco medicines online</h2>
        <ol className="mt-4 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            ["Find your medicine", "Search by brand or generic (salt) name, or pick it from the price list above."],
            ["Add to cart & upload prescription", "Most onco medicines need a valid prescription. Upload a clear photo at checkout or from the Upload Rx page."],
            ["Pharmacist check", "Our pharmacists check the prescription before the order is dispatched."],
            ["Pay & receive", "Pay online or choose Cash on Delivery (₹99 COD fee). Prepaid orders above ₹1,100 ship free. You get a tracking link once dispatched."],
          ].map(([t, d], i) => (
            <li key={t} className="rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 p-5">
              <span className="text-xs font-black text-emerald-600">Step {i + 1}</span>
              <h3 className="mt-1 font-bold text-sm text-gray-900 dark:text-white">{t}</h3>
              <p className="mt-1 text-xs text-gray-600 dark:text-gray-400 leading-relaxed">{d}</p>
            </li>
          ))}
        </ol>
      </section>

      <Faq items={faqs} title="Onco medicines – frequently asked questions" />

      <HelpCard topic="onco medicines" />

      <p className="mt-6 text-xs text-gray-500 leading-relaxed">
        This page lists the onco medicines we stock and their current lowest prices. It is not medical advice: the
        right medicine and dose depend on the type, stage and test results of your cancer, and only your oncologist
        can decide. Prices are for the full pack as listed and may change.{" "}
        <Link href="/cancer" className="text-emerald-600 hover:underline font-semibold">Browse by cancer type →</Link>
      </p>
    </div>
  );
}
