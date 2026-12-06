import Link from "next/link";
import { ArrowRight } from "lucide-react";

/**
 * Link card styled like ProductCard (same border, radius, type scale and
 * gradient button), for salts, manufacturers and cancer types, so those
 * pages look like the rest of the shop.
 */
export default function InfoCard({
  href,
  label,
  title,
  description,
  sub,
  priceLabel,
  price,
  initial,
  cta = "View",
}: {
  href: string;
  /** Small green line above the title (like the manufacturer on a product card). */
  label?: string;
  title: string;
  description?: string;
  sub?: string;
  priceLabel?: string;
  price?: string;
  /** Show a letter tile, e.g. for manufacturers. */
  initial?: boolean;
  cta?: string;
}) {
  return (
    <Link
      href={href}
      className="group flex flex-col h-full bg-white dark:bg-gray-950 border border-gray-100 dark:border-gray-800/70 rounded-2xl p-4 transition-all duration-300 hover:shadow-2xl hover:shadow-emerald-500/5 hover:-translate-y-1 hover:border-emerald-200 dark:hover:border-emerald-900/50"
    >
      <div className="flex items-start gap-3">
        {initial && (
          <span className="w-10 h-10 flex-shrink-0 rounded-xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white font-black flex items-center justify-center shadow-md shadow-emerald-500/10">
            {title[0]}
          </span>
        )}
        <div className="min-w-0 flex-1">
          {label && (
            <div className="text-[9px] text-emerald-600 dark:text-emerald-400 font-black uppercase tracking-widest mb-1.5 truncate">
              {label}
            </div>
          )}
          <h3 className="text-sm font-semibold text-gray-800 dark:text-gray-200 line-clamp-2 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors leading-snug">
            {title}
          </h3>
          {sub && <div className="text-[10px] text-gray-400 font-medium mt-1">{sub}</div>}
        </div>
      </div>

      {description && (
        <p className="text-[11px] text-gray-500 line-clamp-2 mt-2 leading-normal font-medium">{description}</p>
      )}

      <div className="mt-auto pt-4">
        <div className="flex items-center justify-between gap-2 pt-3 border-t border-gray-50 dark:border-gray-900/50">
          <div className="flex flex-col min-w-0">
            {priceLabel && <span className="text-[10px] text-gray-400 leading-none mb-0.5">{priceLabel}</span>}
            {price && <span className="text-base font-black text-gray-950 dark:text-white leading-none">{price}</span>}
          </div>
          <span className="flex items-center justify-center gap-1 px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 group-hover:from-emerald-500 group-hover:to-teal-500 text-white text-xs font-bold rounded-xl transition-all shadow-md shadow-emerald-500/10 whitespace-nowrap">
            {cta} <ArrowRight className="w-3.5 h-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}
