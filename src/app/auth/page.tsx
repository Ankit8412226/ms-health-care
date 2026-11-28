import type { Metadata } from "next";
import AuthPage from "@/components/pages/AuthPage";
import { NOINDEX } from "@/lib/seo";

export const metadata: Metadata = { title: "Sign In", ...NOINDEX };

export default function Page() {
  return <AuthPage />;
}
