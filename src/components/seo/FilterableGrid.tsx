"use client";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";
import InfoCard from "@/components/seo/InfoCard";

export type GridItem = {
  href: string;
  title: string;
  label?: string;
  sub?: string;
  description?: string;
  priceLabel?: string;
  price?: string;
};

/**
 * A–Z grid of cards with an instant filter box. Every card is rendered on the
 * server (this component still SSRs), so crawlers see the full list; the
 * filter only hides non-matching items in the browser.
 */
export default function FilterableGrid({
  items,
  placeholder,
  groupByLetter = true,
  showInitial = false,
}: {
  items: GridItem[];
  placeholder: string;
  groupByLetter?: boolean;
  showInitial?: boolean;
}) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();

  const groups = useMemo(() => {
    const visible = query
      ? items.filter((i) => `${i.title} ${i.label ?? ""} ${i.description ?? ""}`.toLowerCase().includes(query))
      : items;
    if (!groupByLetter) return [["", visible]] as [string, GridItem[]][];
    const map = new Map<string, GridItem[]>();
    for (const i of visible) {
      const l = /[a-z]/i.test(i.title[0] ?? "") ? i.title[0].toUpperCase() : "#";
      map.set(l, [...(map.get(l) ?? []), i]);
    }
    return [...map.entries()];
  }, [items, query, groupByLetter]);

  const count = groups.reduce((n, [, list]) => n + list.length, 0);

  return (
    <div>
      <div className="relative max-w-md mb-4">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-full pl-11 pr-10 py-2.5 text-sm shadow-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 dark:text-white"
        />
        {q && (
          <button
            type="button"
            onClick={() => setQ("")}
            aria-label="Clear"
            className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-gray-400 hover:text-gray-600 cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        )}
      </div>

      {groupByLetter && !query && (
        <nav aria-label="Jump to letter" className="flex flex-wrap gap-1.5 mb-2">
          {groups.map(([l]) => (
            <a
              key={l}
              href={`#letter-${l}`}
              className="w-8 h-8 inline-flex items-center justify-center rounded-full text-xs font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
            >
              {l}
            </a>
          ))}
        </nav>
      )}

      {count === 0 && <p className="py-16 text-center text-sm text-gray-500">No match for &ldquo;{q}&rdquo;.</p>}

      {groups.map(([letter, list]) =>
        list.length === 0 ? null : (
          <section key={letter || "all"} id={letter ? `letter-${letter}` : undefined} className="mt-8 scroll-mt-24">
            {letter && <h2 className="text-lg font-black text-gray-900 dark:text-white mb-4">{letter}</h2>}
            <ul className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6">
              {list.map((i) => (
                <li key={i.href}>
                  <InfoCard {...i} initial={showInitial} />
                </li>
              ))}
            </ul>
          </section>
        )
      )}
    </div>
  );
}
