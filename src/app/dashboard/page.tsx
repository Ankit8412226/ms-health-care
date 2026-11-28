import type { Metadata } from "next";
import { Suspense } from "react";
import DashboardPage from "@/components/pages/DashboardPage";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "My Account", ...NOINDEX };

export default function Page() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center text-gray-500">Loading Dashboard...</div>}>
      <DashboardPage />
    </Suspense>
  );
}
