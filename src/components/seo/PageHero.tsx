import Link from "next/link";
import type { ReactNode } from "react";

export type Crumb = { label: string; href?: string };
export type Stat = { label: string; value: string };

/**
 * Page header for the salt, manufacturer and cancer pages. Same layout as the
 * category and product pages (breadcrumb, plain H1, short intro), so these
 * pages look like the rest of the shop. Stats are shown as a row of small
 * chips instead of big tiles.
 */
export default function PageHero({
  crumbs,
  eyebrow,
  title,
  intro,
  stats = [],
  badge,
  children,
}: {
  crumbs: Crumb[];
  eyebrow?: string;
  title: string;
  intro?: ReactNode;
  stats?: Stat[];
  badge?: ReactNode;
  children?: ReactNode;
}) {
  return (
    <>
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-6">
        {crumbs.map((c, i) => (
          <span key={c.label} className="flex items-center gap-2">
            {i > 0 && <span>/</span>}
            {c.href ? (
              <Link href={c.href} className="hover:text-emerald-600">{c.label}</Link>
            ) : (
              <span className="text-gray-700 dark:text-gray-300">{c.label}</span>
            )}
          </span>
        ))}
      </nav>

      <header className="mb-8">
        {(eyebrow || badge) && (
          <div className="flex flex-wrap items-center gap-2 mb-2">
            {eyebrow && (
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-600 dark:text-emerald-400">{eyebrow}</span>
            )}
            {badge}
          </div>
        )}
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">{title}</h1>
        {intro && (
          <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl">{intro}</p>
        )}

        {stats.length > 0 && (
          <dl className="mt-4 flex flex-wrap gap-2">
            {stats.map((s) => (
              <div
                key={s.label}
                className="inline-flex items-baseline gap-1.5 px-3 py-1.5 rounded-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 text-xs"
              >
                <dt className="text-gray-500">{s.label}</dt>
                <dd className="font-bold text-gray-900 dark:text-white">{s.value}</dd>
              </div>
            ))}
          </dl>
        )}
        {children}
      </header>
    </>
  );
}
