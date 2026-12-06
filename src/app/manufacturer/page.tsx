import { pageMetadata } from "@/lib/seo";
import { getManufacturerGroups, manufacturerHref, maxDiscount } from "@/lib/manufacturers";
import PageHero from "@/components/seo/PageHero";
import FilterableGrid, { type GridItem } from "@/components/seo/FilterableGrid";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Medicines by Manufacturer – Cipla, Natco, Hetero & More",
  description:
    "Browse genuine cancer, transplant, HIV and hepatitis medicines by manufacturer. Compare prices from Cipla, Natco, Hetero, Zydus, Intas and more.",
  path: "/manufacturer",
});

/** Every manufacturer page, A–Z with a filter: the crawl hub that links them all. */
export default async function Page() {
  const groups = [...(await getManufacturerGroups()).values()].sort((a, b) => a.name.localeCompare(b.name));
  const total = groups.reduce((n, g) => n + g.products.length, 0);
  const top = [...groups].sort((a, b) => b.products.length - a.products.length).slice(0, 3).map((g) => g.name);

  const items: GridItem[] = groups.map((g) => {
    const off = maxDiscount(g.products);
    return {
      href: manufacturerHref(g.slug),
      title: g.name,
      sub: `${g.products.length} medicines`,
      priceLabel: off >= 10 ? "Save up to" : undefined,
      price: off >= 10 ? `${off}% off` : undefined,
    };
  });

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <PageHero
        crumbs={[{ label: "Home", href: "/" }, { label: "Manufacturers" }]}
        eyebrow="Shop by brand"
        title="Medicines by Manufacturer"
        intro={`Every medicine we stock, grouped by the company that makes it — from ${top.join(", ")} and more. All sourced from licensed distributors.`}
        stats={[
          { label: "Manufacturers", value: String(groups.length) },
          { label: "Medicines", value: total.toLocaleString("en-IN") },
          { label: "Payment", value: "COD & Online" },
          { label: "Free delivery", value: "Above ₹1,100" },
        ]}
      />

      <FilterableGrid items={items} placeholder="Search a manufacturer, e.g. Cipla" showInitial />
    </div>
  );
}
