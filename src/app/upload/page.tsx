import type { Metadata } from "next";
import UploadPage from "@/components/pages/UploadPage";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Upload Prescription – Order Medicines with Rx",
  description: "Upload your doctor's prescription (PDF or image) to order anti-cancer and prescription medicines online. Verified by licensed pharmacists.",
  path: "/upload",
});

export default function Page() {
  return <UploadPage />;
}
