import Link from "next/link";
import { ArrowRight, ShieldCheck, Trophy } from "lucide-react";
import SafeImage from "@/components/SafeImage";
import { IMAGE_WIDTHS } from "@/lib/imageUrl";
import { productAlt, productHref } from "@/lib/links";
import type { ApiProduct } from "@/lib/seo";

export const rupees = (n?: number) => `₹${Math.round(n ?? 0).toLocaleString("en-IN")}`;
export const discountOf = (p: Pick<ApiProduct, "price" | "regularPrice">) => {
  const price = p.price ?? 0;
  const mrp = p.regularPrice ?? 0;
  return mrp > price && price > 0 ? Math.floor(((mrp - price) / mrp) * 100) : 0;
};
const packOf = (p: ApiProduct) => (p.packSize && !/^n\/?a$/i.test(p.packSize.trim()) ? p.packSize : "");

/**
 * Comparison rows for a set of products: thumbnail, name, maker, pack, price
 * with MRP and saving. Rows are plain links, so every product is crawlable
 * and the list reads well on a phone (no horizontal-scrolling table).
 */
export default function PriceList({
  products,
  highlightId,
  secondary = (p) => [p.manufacturer, packOf(p)].filter(Boolean).join(" · "),
}: {
  products: ApiProduct[];
  /** Product to mark as the lowest price. */
  highlightId?: string;
  /** Second line under the name. */
  secondary?: (p: ApiProduct) => React.ReactNode;
}) {
  return (
    <ul className="divide-y divide-gray-100 dark:divide-gray-800/70">
      {products.map((p) => {
        const off = discountOf(p);
        const lowest = highlightId === p._id;
        const price = p.price ?? 0;
        return (
          <li key={p._id}>
            <Link
              href={productHref(p)}
              className={`group flex items-center gap-3 sm:gap-4 px-4 sm:px-5 py-3.5 transition-colors ${
                lowest
                  ? "bg-emerald-50/70 dark:bg-emerald-950/20 hover:bg-emerald-50"
                  : "hover:bg-gray-50/80 dark:hover:bg-gray-900/40"
              }`}
            >
              <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex-shrink-0 rounded-xl bg-white dark:bg-gray-900 border border-gray-100 dark:border-gray-800 overflow-hidden">
                <SafeImage
                  src={p.image}
                  alt={productAlt(p)}
                  fill
                  cldWidth={IMAGE_WIDTHS.thumbnail}
                  sizes="64px"
                  className="object-contain p-1.5 mix-blend-multiply dark:mix-blend-normal"
                />
              </div>

              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-sm sm:text-[15px] text-gray-900 dark:text-white group-hover:text-emerald-700 dark:group-hover:text-emerald-400 transition-colors">
                    {p.name}
                  </span>
                  {lowest && (
                    <span className="inline-flex items-center gap-1 text-[9px] font-black uppercase tracking-wider bg-emerald-600 text-white px-1.5 py-0.5 rounded">
                      <Trophy className="w-2.5 h-2.5" /> Lowest price
                    </span>
                  )}
                  {p.prescriptionRequired && (
                    <span className="inline-flex items-center gap-0.5 text-[9px] font-black uppercase tracking-wider bg-teal-500/10 text-teal-700 dark:text-teal-400 px-1.5 py-0.5 rounded">
                      <ShieldCheck className="w-2.5 h-2.5" /> Rx
                    </span>
                  )}
                </div>
                <div className="mt-0.5 text-xs text-gray-500 dark:text-gray-400 truncate">{secondary(p)}</div>
              </div>

              <div className="text-right flex-shrink-0">
                {price > 0 ? (
                  <>
                    <div className="font-black text-gray-900 dark:text-white">{rupees(price)}</div>
                    {off > 0 && (
                      <div className="text-[11px] whitespace-nowrap">
                        <span className="text-gray-400 line-through">{rupees(p.regularPrice)}</span>{" "}
                        <span className="font-bold text-rose-600 dark:text-rose-400">{off}% off</span>
                      </div>
                    )}
                  </>
                ) : (
                  <span className="text-xs text-gray-400">On request</span>
                )}
              </div>
              <ArrowRight className="hidden sm:block w-4 h-4 text-gray-300 group-hover:text-emerald-500 group-hover:translate-x-0.5 transition-all flex-shrink-0" />
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
