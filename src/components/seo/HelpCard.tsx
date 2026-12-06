import Link from "next/link";
import { MessageCircle, Phone, Upload } from "lucide-react";

/** "Talk to a pharmacist" call-to-action shown at the end of comparison pages. */
export default function HelpCard({ topic }: { topic?: string }) {
  const text = encodeURIComponent(
    `Hello Onco Life India, I need help${topic ? ` choosing ${topic}` : " with a medicine"}.`
  );
  return (
    <aside className="mt-12 relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-600 via-teal-600 to-cyan-700 p-6 sm:p-8 text-white shadow-xl shadow-emerald-600/20">
      <div className="absolute -top-10 -right-10 w-48 h-48 bg-white/10 rounded-full blur-2xl pointer-events-none" />
      <div className="relative flex flex-col md:flex-row md:items-center gap-6">
        <div className="flex-1">
          <h2 className="text-xl font-black">Not sure which brand to choose?</h2>
          <p className="mt-1.5 text-sm text-emerald-50/90 max-w-xl leading-relaxed">
            Our pharmacists can confirm the right strength, check availability and help with your prescription.
            Always take the strength your doctor prescribed.
          </p>
        </div>
        <div className="flex flex-wrap gap-2.5">
          <a
            href={`https://wa.me/919540294099?text=${text}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white text-emerald-700 text-sm font-bold hover:bg-emerald-50 transition-colors"
          >
            <MessageCircle className="w-4 h-4" /> WhatsApp
          </a>
          <a
            href="tel:+919540294099"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-sm font-bold hover:bg-white/25 transition-colors"
          >
            <Phone className="w-4 h-4" /> Call
          </a>
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white/15 border border-white/25 text-sm font-bold hover:bg-white/25 transition-colors"
          >
            <Upload className="w-4 h-4" /> Upload Rx
          </Link>
        </div>
      </div>
    </aside>
  );
}
