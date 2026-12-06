import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { getManufacturerGroups, manufacturerHref } from "@/lib/manufacturers";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Medicines by Manufacturer – Cipla, Natco, Hetero & More",
  description:
    "Browse genuine cancer, transplant, HIV and hepatitis medicines by manufacturer. Compare prices from Cipla, Natco, Hetero, Zydus, Intas and more.",
  path: "/manufacturer",
});

/** Every manufacturer page, largest first: the crawl hub that links them all. */
export default async function Page() {
  const groups = [...(await getManufacturerGroups()).values()].sort(
    (a, b) => b.products.length - a.products.length || a.name.localeCompare(b.name)
  );

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-600">Home</Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300">Manufacturers</span>
      </nav>

      <header className="mb-8 max-w-3xl">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Medicines by Manufacturer</h1>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          {groups.length} pharmaceutical companies. Pick a manufacturer to see every medicine we stock from them, with
          prices.
        </p>
      </header>

      <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {groups.map((g) => (
          <li key={g.slug}>
            <Link
              href={manufacturerHref(g.slug)}
              className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl border border-gray-200 dark:border-gray-800 hover:border-emerald-500 bg-white/60 dark:bg-gray-900/40"
            >
              <span className="text-sm font-semibold text-gray-800 dark:text-gray-200">{g.name}</span>
              <span className="text-xs text-gray-400 whitespace-nowrap">{g.products.length} medicines</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
