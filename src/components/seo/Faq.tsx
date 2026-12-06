import { ChevronDown } from "lucide-react";

/**
 * Accordion built on <details>, so answers stay in the HTML for search
 * engines (and match the FAQPage structured data) without any JavaScript.
 */
export default function Faq({ items, title = "Frequently asked questions" }: { items: { q: string; a: string }[]; title?: string }) {
  if (items.length === 0) return null;
  return (
    <section className="mt-12">
      <h2 className="text-xl font-black text-gray-900 dark:text-white mb-4">{title}</h2>
      <div className="space-y-3">
        {items.map((f, i) => (
          <details
            key={f.q}
            open={i === 0}
            className="group rounded-2xl border border-gray-100 dark:border-gray-800 bg-white dark:bg-gray-950 open:shadow-md open:shadow-emerald-500/5 open:border-emerald-200 dark:open:border-emerald-900/50 transition-all"
          >
            <summary className="flex items-center justify-between gap-4 cursor-pointer list-none px-5 py-4 font-semibold text-sm sm:text-[15px] text-gray-900 dark:text-white [&::-webkit-details-marker]:hidden">
              {f.q}
              <ChevronDown className="w-4 h-4 text-gray-400 flex-shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <p className="px-5 pb-4 -mt-1 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">{f.a}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
