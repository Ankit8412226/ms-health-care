import type { Metadata } from "next";
import { Suspense } from "react";
import { Loader2 } from "lucide-react";
import { permanentRedirect } from "next/navigation";
import BlogPage from "@/components/pages/BlogPage";
import Link from "next/link";
import { getAllBlogs, getBlog, pageMetadata } from "@/lib/seo";
import { blogHref } from "@/lib/links";

export const metadata: Metadata = pageMetadata({
  title: "Health & Cancer Care Blog – Expert Medical Insights",
  description:
    "Articles on cancer treatment, chemotherapy, oncology medicines, chronic disease management and healthy living from the Onco Life India clinical team.",
  path: "/blog",
});

type Props = { searchParams: Promise<{ [key: string]: string | string[] | undefined }> };

export default async function Page({ searchParams }: Props) {
  // Legacy /blog?id=<id or slug> → each post now has its own page.
  const { id } = await searchParams;
  if (typeof id === "string" && id) {
    const b = await getBlog(id);
    if (b?.slug) permanentRedirect(blogHref(b));
  }

  const posts = (await getAllBlogs()).filter((b) => b.slug);

  return (
    <>
    <Suspense fallback={
      <div className="min-h-screen flex items-center justify-center bg-slate-50 dark:bg-slate-950">
        <Loader2 className="w-8 h-8 text-emerald-600 animate-spin" />
      </div>
    }>
      <BlogPage />
    </Suspense>
    {posts.length > 0 && (
      <nav aria-label="All articles" className="max-w-7xl mx-auto px-4 sm:px-6 pb-16">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Article index</h2>
        <ul className="grid sm:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-2">
          {posts.map((b) => (
            <li key={b._id}>
              <Link href={blogHref(b)} className="text-sm text-gray-600 dark:text-gray-400 hover:text-emerald-600">
                {b.title}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    )}
    </>
  );
}
