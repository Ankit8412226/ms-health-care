import Link from "next/link";
import { MessageCircle, Search } from "lucide-react";
import { whatsappHref } from "@/lib/links";

/**
 * Shown (with a 404 status) when a product no longer exists. Keeps the visitor
 * moving: search, browse by salt or cancer type, or ask a pharmacist.
 */
export default function ProductNotFound() {
  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16 text-center">
      <div className="w-14 h-14 mx-auto rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 flex items-center justify-center">
        <Search className="w-7 h-7 text-emerald-600" />
      </div>
      <h1 className="mt-5 text-2xl sm:text-3xl font-black text-gray-900 dark:text-white">This medicine is no longer listed</h1>
      <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
        It may have been discontinued or renamed. Search by brand or salt name to find the same medicine from another
        brand, or ask our pharmacist on WhatsApp.
      </p>

      <form action="/shop" method="get" className="mt-6 flex gap-2 max-w-md mx-auto">
        <input
          name="search"
          required
          placeholder="Search medicine or salt, e.g. Imatinib"
          aria-label="Search medicine or salt"
          className="flex-1 bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-800 rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:ring-4 focus:ring-emerald-500/15 focus:border-emerald-500 dark:text-white"
        />
        <button className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-bold rounded-xl">Search</button>
      </form>

      <div className="mt-6 flex flex-wrap justify-center gap-2">
        {[
          { href: "/salt", label: "Medicines by salt" },
          { href: "/cancer", label: "Medicines by cancer type" },
          { href: "/shop", label: "All medicines" },
        ].map((l) => (
          <Link
            key={l.href}
            href={l.href}
            className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 hover:text-emerald-700 transition-colors"
          >
            {l.label}
          </Link>
        ))}
      </div>

      <a
        href={whatsappHref("Hello Onco Life India, I am looking for a medicine that is no longer listed on your website.")}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-8 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#22c35e] text-white text-sm font-bold"
      >
        <MessageCircle className="w-4 h-4" /> Ask a pharmacist
      </a>
    </div>
  );
}
