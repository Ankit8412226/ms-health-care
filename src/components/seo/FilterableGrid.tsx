"use client";
import Link from "next/link";
import { useMemo, useState } from "react";
import { Search, X } from "lucide-react";

export type GridItem = { href: string; title: string; subtitle?: string; meta?: string };

/**
 * A–Z grid of links with an instant filter box. Every link is rendered on the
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
      ? items.filter((i) => `${i.title} ${i.subtitle ?? ""}`.toLowerCase().includes(query))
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
      <div className="sticky top-16 z-20 -mx-4 sm:-mx-2 px-4 sm:px-2 py-3 rounded-b-2xl bg-emerald-50/80 dark:bg-gray-950/80 backdrop-blur-md">
        <div className="relative max-w-xl">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={placeholder}
            aria-label={placeholder}
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-2xl pl-11 pr-10 py-3 text-sm shadow-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 dark:text-white"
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
          <nav aria-label="Jump to letter" className="flex flex-wrap gap-1 mt-3">
            {groups.map(([l]) => (
              <a
                key={l}
                href={`#letter-${l}`}
                className="w-7 h-7 inline-flex items-center justify-center rounded-lg text-xs font-bold text-gray-600 dark:text-gray-400 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-600"
              >
                {l}
              </a>
            ))}
          </nav>
        )}
      </div>

      {count === 0 && (
        <p className="py-16 text-center text-sm text-gray-500">No match for &ldquo;{q}&rdquo;.</p>
      )}

      {groups.map(([letter, list]) =>
        list.length === 0 ? null : (
          <section key={letter || "all"} id={letter ? `letter-${letter}` : undefined} className="mt-6 scroll-mt-40">
            {letter && <h2 className="text-sm font-black text-emerald-700 dark:text-emerald-400 mb-3">{letter}</h2>}
            <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {list.map((i) => (
                <li key={i.href}>
                  <Link
                    href={i.href}
                    className="group flex items-center gap-3 h-full px-4 py-3 rounded-2xl bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800 hover:border-emerald-300 dark:hover:border-emerald-800 hover:shadow-lg hover:shadow-emerald-500/5 hover:-translate-y-0.5 transition-all"
                  >
                    {showInitial && (
                      <span className="w-10 h-10 flex-shrink-0 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-black flex items-center justify-center shadow-sm">
                        {i.title[0]}
                      </span>
                    )}
                    <span className="flex-1 min-w-0">
                      <span className="block font-bold text-sm text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 truncate">
                        {i.title}
                      </span>
                      {i.subtitle && <span className="block text-xs text-gray-500 truncate">{i.subtitle}</span>}
                    </span>
                    {i.meta && (
                      <span className="text-[11px] font-bold text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40 px-2 py-1 rounded-lg whitespace-nowrap">
                        {i.meta}
                      </span>
                    )}
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )
      )}
    </div>
  );
}
