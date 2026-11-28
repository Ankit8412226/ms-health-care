import type { Metadata } from "next";
import CartPage from "@/components/pages/CartPage";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Your Cart", ...NOINDEX };

export default function Page() {
  return <CartPage />;
}
