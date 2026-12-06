import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { pageMetadata } from "@/lib/seo";
import { conditionHref, getConditions } from "@/lib/conditions";
import { cheapest } from "@/lib/saltPages";
import { rupees } from "@/components/seo/PriceList";
import PageHero from "@/components/seo/PageHero";
import HelpCard from "@/components/seo/HelpCard";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Cancer Medicines by Type – Price List in India",
  description:
    "Find medicines for breast, lung, prostate, blood cancer and more, grouped by cancer type. Compare prices of genuine brands. ✓ Cash on Delivery ✓ Free delivery above ₹1,100.",
  path: "/cancer",
});

/** Hub linking every cancer-type page. */
export default async function Page() {
  const conditions = await getConditions();
  const brands = new Set(conditions.flatMap((c) => c.products.map((p) => p._id))).size;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Cancer Medicines" }]}
        eyebrow="Medicines by cancer type"
        title="Cancer Medicines by Type"
        intro="Choose a cancer type to see the medicines used in its treatment, grouped by how they work, with prices of every brand we stock."
        stats={[
          { label: "Cancer types", value: String(conditions.length) },
          { label: "Brands", value: brands.toLocaleString("en-IN") },
          { label: "Payment", value: "COD & Online" },
          { label: "Free delivery", value: "Above ₹1,100" },
        ]}
      />

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {conditions.map((c) => {
          const salts = new Set(c.sections.flatMap((s) => s.entries.map((e) => e.label)));
          const low = cheapest(c.products);
          return (
            <li key={c.slug}>
              <Link
                href={conditionHref(c.slug)}
                className="group flex flex-col h-full p-5 rounded-3xl bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 hover:border-emerald-300 dark:hover:border-emerald-800 hover:shadow-lg hover:shadow-emerald-500/5 hover:-translate-y-0.5 transition-all"
              >
                <span className="flex items-start justify-between gap-3">
                  <span className="font-black text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400">
                    {c.name}
                  </span>
                  <ArrowRight className="w-4 h-4 mt-1 text-gray-300 group-hover:text-emerald-500 flex-shrink-0" />
                </span>
                <span className="mt-1.5 text-xs text-gray-500 line-clamp-2">{[...salts].slice(0, 5).join(", ")}</span>
                <span className="mt-auto pt-4 flex items-center gap-2 text-[11px] font-bold">
                  <span className="text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-lg">
                    {salts.size} medicines
                  </span>
                  {low && <span className="text-gray-500">from {rupees(low.price)}</span>}
                </span>
              </Link>
            </li>
          );
        })}
      </ul>

      <HelpCard />

      <p className="mt-6 text-xs text-gray-500 leading-relaxed">
        These pages group medicines by the cancers they are used for. They are not medical advice; your oncologist
        decides which medicine is right for you.
      </p>
    </div>
  );
}
