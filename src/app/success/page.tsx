import type { Metadata } from "next";
import SuccessPage from "@/components/pages/SuccessPage";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Order Placed", ...NOINDEX };

export default function Page() {
  return <SuccessPage />;
}
