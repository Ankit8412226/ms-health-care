import Link from "next/link";
import { pageMetadata } from "@/lib/seo";
import { saltHref } from "@/lib/salt";
import { getSaltGroups } from "@/lib/saltPages";

export const revalidate = 3600;

export const metadata = pageMetadata({
  title: "Medicines by Salt – Compare Generic Prices in India",
  description:
    "Find medicines by salt (generic name) and compare prices of every brand in India. Cancer, transplant, HIV, hepatitis and critical care medicines.",
  path: "/salt",
});

/** A–Z index of every salt page: the crawl hub that links them all. */
export default async function Page() {
  const groups = [...(await getSaltGroups()).values()].sort((a, b) => a.label.localeCompare(b.label));
  const byLetter = new Map<string, typeof groups>();
  for (const g of groups) {
    const letter = /[A-Z]/.test(g.label[0]?.toUpperCase()) ? g.label[0].toUpperCase() : "#";
    const list = byLetter.get(letter);
    if (list) list.push(g);
    else byLetter.set(letter, [g]);
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-600">Home</Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300">Medicines by Salt</span>
      </nav>

      <header className="mb-8 max-w-3xl">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">Medicines by Salt</h1>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          Search by the generic name (salt) printed on your prescription and compare the price of every brand we
          stock. {groups.length} salts listed.
        </p>
      </header>

      <nav aria-label="Jump to letter" className="flex flex-wrap gap-1.5 mb-8">
        {[...byLetter.keys()].map((l) => (
          <a key={l} href={`#${l}`} className="w-8 h-8 inline-flex items-center justify-center rounded-lg border border-gray-200 dark:border-gray-800 text-sm font-semibold hover:border-emerald-500">
            {l}
          </a>
        ))}
      </nav>

      {[...byLetter.entries()].map(([letter, list]) => (
        <section key={letter} id={letter} className="mb-8 scroll-mt-24">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3">{letter}</h2>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2">
            {list.map((g) => (
              <li key={g.slug}>
                <Link href={saltHref(g.slug)} className="text-sm text-gray-700 dark:text-gray-300 hover:text-emerald-600">
                  {g.label} <span className="text-gray-400">({g.products.length} brands)</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
