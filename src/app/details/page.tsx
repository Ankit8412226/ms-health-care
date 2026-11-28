import { notFound, permanentRedirect } from "next/navigation";
import { getProduct } from "@/lib/seo";
import { productHref } from "@/lib/links";

// Legacy URL (/details?id=<mongo id or slug>) → permanent redirect to /product/<slug>.
type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function Page({ searchParams }: Props) {
  const { id } = await searchParams;
  const p = typeof id === "string" && id ? await getProduct(id) : null;
  if (!p) notFound();
  permanentRedirect(productHref(p));
}
