import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import CalculatorPage from "@/components/pages/CalculatorPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Pediatric Dosage Calculator – Child Dose from Adult Dose",
  description: "Free pediatric dose calculator using standard rules. Calculate child doses from adult standards for pharmacy study and clinical guidance.",
  path: "/calculator",
});

export default function Page() {
  return (
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    }>
      <CalculatorPage />
    </Suspense>
  );
}
