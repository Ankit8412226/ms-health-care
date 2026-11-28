import type { Metadata } from "next";
import CheckoutPage from "@/components/pages/CheckoutPage";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Checkout", ...NOINDEX };

export default function Page() {
  return <CheckoutPage />;
}
