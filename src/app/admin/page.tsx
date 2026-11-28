import type { Metadata } from "next";
import AdminPage from "@/components/pages/AdminPage";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Admin", ...NOINDEX };

export default function Page() {
  return <AdminPage />;
}
