import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { conditionHref, getConditions } from "@/lib/conditions";
import { cheapest } from "@/lib/saltPages";
import { rupees } from "@/components/seo/PriceList";
import PageHero from "@/components/seo/PageHero";
import HelpCard from "@/components/seo/HelpCard";
import InfoCard from "@/components/seo/InfoCard";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Onco Medicines by Cancer Type – Price List in India",
  description:
    "Onco medicines for breast, lung, prostate, blood cancer and more, grouped by cancer type. Compare prices of genuine brands. ✓ Cash on Delivery ✓ Free delivery above ₹1,100.",
  path: "/cancer",
});

/** Hub linking every cancer-type page. */
export default async function Page() {
  const conditions = await getConditions();
  const brands = new Set(conditions.flatMap((c) => c.products.map((p) => p._id))).size;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Cancer Medicines" }]}
        eyebrow="Medicines by cancer type"
        title="Onco Medicines by Cancer Type"
        intro={
          <>
            Onco (oncology) medicines are the medicines used to treat cancer. Choose a cancer type to see the medicines
            used in its treatment, grouped by how they work, with prices of every brand we stock. Looking for a full
            list? See the{" "}
            <Link href="/onco-medicines" className="text-emerald-600 hover:underline font-semibold">onco medicines price list</Link>.
          </>
        }
        stats={[
          { label: "Cancer types", value: String(conditions.length) },
          { label: "Brands", value: brands.toLocaleString("en-IN") },
          { label: "Payment", value: "COD & Online" },
          { label: "Free delivery", value: "Above ₹1,100" },
        ]}
      />

      <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
        {conditions.map((c) => {
          const salts = new Set(c.sections.flatMap((s) => s.entries.map((e) => e.label)));
          const low = cheapest(c.products);
          return (
            <li key={c.slug}>
              <InfoCard
                href={conditionHref(c.slug)}
                label={`${salts.size} medicines`}
                title={c.name}
                description={[...salts].slice(0, 5).join(", ")}
                priceLabel={low ? "from" : undefined}
                price={low ? rupees(low.price) : undefined}
              />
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
