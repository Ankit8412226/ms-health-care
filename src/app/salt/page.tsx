import { pageMetadata } from "@/lib/seo";
import { saltHref } from "@/lib/salt";
import { cheapest, getSaltGroups } from "@/lib/saltPages";
import PageHero from "@/components/seo/PageHero";
import FilterableGrid, { type GridItem } from "@/components/seo/FilterableGrid";
import HelpCard from "@/components/seo/HelpCard";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Medicines by Salt – Compare Generic Prices in India",
  description:
    "Find medicines by salt (generic name) and compare prices of every brand in India. Cancer, transplant, HIV, hepatitis and critical care medicines.",
  path: "/salt",
});

const rupees = (n?: number) => `₹${Math.round(n ?? 0).toLocaleString("en-IN")}`;

/** A–Z index of every salt page: the crawl hub that links them all. */
export default async function Page() {
  const groups = [...(await getSaltGroups()).values()].sort((a, b) => a.label.localeCompare(b.label));
  const brands = groups.reduce((n, g) => n + g.products.length, 0);

  const items: GridItem[] = groups.map((g) => {
    const low = cheapest(g.products);
    return {
      href: saltHref(g.slug),
      label: g.form || "Medicine",
      title: g.label,
      sub: `${g.products.length} brands`,
      description: g.products.slice(0, 3).map((p) => p.name).join(", "),
      priceLabel: low ? "from" : undefined,
      price: low ? rupees(low.price) : undefined,
    };
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Medicines by Salt" }]}
        eyebrow="Generic name search"
        title="Medicines by Salt"
        intro="Search by the generic name (salt) printed on your prescription and compare the price of every brand we stock — same medicine, different manufacturers."
        stats={[
          { label: "Salts", value: String(groups.length) },
          { label: "Brands compared", value: brands.toLocaleString("en-IN") },
          { label: "Payment", value: "COD & Online" },
          { label: "Free delivery", value: "Above ₹1,100" },
        ]}
      />

      <FilterableGrid items={items} placeholder="Search a salt, e.g. Imatinib" />

      <HelpCard />
    </div>
  );
}
