import Link from "next/link";
import type { ReactNode } from "react";

export type Crumb = { label: string; href?: string };
export type Stat = { label: string; value: string };

/**
 * Header used by the salt and manufacturer pages: breadcrumb, gradient panel
 * in the same style as the home hero, H1, intro and a row of stat tiles.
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
      <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 text-xs text-gray-500 mb-5">
        {crumbs.map((c, i) => (
          <span key={c.label} className="flex items-center gap-2">
            {i > 0 && <span className="text-gray-300 dark:text-gray-700">/</span>}
            {c.href ? (
              <Link href={c.href} className="hover:text-emerald-600 transition-colors">{c.label}</Link>
            ) : (
              <span className="text-gray-700 dark:text-gray-300 font-medium">{c.label}</span>
            )}
          </span>
        ))}
      </nav>

      <header className="relative overflow-hidden rounded-3xl border border-emerald-100/70 dark:border-gray-800 bg-gradient-to-br from-emerald-50 via-teal-50/70 to-cyan-50 dark:from-gray-900 dark:via-gray-900 dark:to-gray-950 p-6 sm:p-8 mb-8 shadow-xl shadow-emerald-500/5">
        <div className="absolute -top-16 -right-16 w-56 h-56 bg-emerald-300/20 dark:bg-emerald-500/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-20 -left-10 w-64 h-64 bg-cyan-300/20 dark:bg-cyan-500/10 rounded-full blur-3xl pointer-events-none" />

        <div className="relative">
          <div className="flex flex-wrap items-center gap-2 mb-3">
            {eyebrow && (
              <span className="inline-flex items-center text-[11px] font-bold uppercase tracking-widest text-emerald-700 dark:text-emerald-400 bg-white/70 dark:bg-emerald-950/40 border border-emerald-200/60 dark:border-emerald-900/40 px-3 py-1 rounded-full">
                {eyebrow}
              </span>
            )}
            {badge}
          </div>
          <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-gray-900 dark:text-white leading-tight">{title}</h1>
          {intro && (
            <p className="mt-3 text-sm sm:text-base text-gray-600 dark:text-gray-400 leading-relaxed max-w-3xl">{intro}</p>
          )}

          {stats.length > 0 && (
            <dl className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3">
              {stats.map((s) => (
                <div
                  key={s.label}
                  className="rounded-2xl bg-white/80 dark:bg-gray-900/70 border border-white dark:border-gray-800 px-4 py-3 shadow-sm"
                >
                  <dt className="text-[10px] font-bold uppercase tracking-wider text-gray-400">{s.label}</dt>
                  <dd className="mt-0.5 text-lg font-black text-gray-900 dark:text-white truncate">{s.value}</dd>
                </div>
              ))}
            </dl>
          )}
          {children}
        </div>
      </header>
    </>
  );
}
