import type { Metadata } from "next";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { cache } from "react";
import { Calendar, Clock, User } from "lucide-react";
import ArticleBody from "@/components/ArticleBody";
import JsonLd from "@/components/JsonLd";
import SafeImage from "@/components/SafeImage";
import { blogHref } from "@/lib/links";
import { SITE_URL, clip, getAllBlogs, getBlog, pageMetadata } from "@/lib/seo";

export const revalidate = 3600;
export async function generateStaticParams() {
  return (await getAllBlogs()).filter((b) => b.slug).map((b) => ({ slug: b.slug! }));
}

type Props = { params: Promise<{ slug: string }> };

const loadBlog = cache(async (slug: string) => getBlog(decodeURIComponent(slug)));

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const b = await loadBlog((await params).slug);
  if (!b) return { title: "Article not found", robots: { index: false } };
  return {
    ...pageMetadata({
      title: b.title,
      description: clip(b.desc || b.content),
      path: blogHref(b),
      image: b.image || undefined,
      type: "article",
    }),
    authors: b.author ? [{ name: b.author }] : undefined,
  };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  const b = await loadBlog(slug);
  if (!b) notFound();
  if (b.slug && decodeURIComponent(slug) !== b.slug) permanentRedirect(blogHref(b));

  const more = (await getAllBlogs()).filter((x) => x._id !== b._id).slice(0, 4);
  const published = b.createdAt ? new Date(b.createdAt) : null;
  const url = `${SITE_URL}${blogHref(b)}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "BlogPosting",
      headline: b.title,
      description: clip(b.desc || b.content),
      image: b.image ? [b.image] : undefined,
      datePublished: b.createdAt,
      dateModified: b.updatedAt || b.createdAt,
      author: { "@type": "Person", name: b.author || "Onco Life India" },
      publisher: { "@id": `${SITE_URL}/#organization` },
      mainEntityOfPage: url,
      articleSection: b.category,
      keywords: b.tags?.join(", ") || undefined,
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
        { "@type": "ListItem", position: 3, name: b.title, item: url },
      ],
    },
  ];

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-8">
      <JsonLd data={jsonLd} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-600">Home</Link>
        <span>/</span>
        <Link href="/blog" className="hover:text-emerald-600">Blog</Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300 truncate max-w-[240px]">{b.title}</span>
      </nav>

      <header className="space-y-4 mb-8">
        {b.category && (
          <span className="inline-block bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 text-xs font-bold px-3 py-1.5 rounded-full uppercase tracking-wider">
            {b.category}
          </span>
        )}
        <h1 className="text-2xl sm:text-4xl font-black text-gray-900 dark:text-white leading-tight">{b.title}</h1>
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs font-semibold text-gray-400 border-y border-gray-100 dark:border-gray-800 py-3.5">
          <span className="flex items-center gap-1.5"><User className="w-4 h-4 text-emerald-600" /> {b.author || "Onco Life India"}</span>
          {published && (
            <time dateTime={b.createdAt} className="flex items-center gap-1.5">
              <Calendar className="w-4 h-4 text-emerald-600" />
              {published.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
            </time>
          )}
          {b.readTime && <span className="flex items-center gap-1.5"><Clock className="w-4 h-4 text-emerald-600" /> {b.readTime}</span>}
        </div>
      </header>

      {b.image && (
        <div className="relative w-full aspect-[21/9] rounded-2xl overflow-hidden bg-gray-100 mb-8">
          <SafeImage src={b.image} alt={b.title} fill priority className="object-cover" sizes="(max-width: 896px) 100vw, 896px" />
        </div>
      )}

      <ArticleBody content={b.content || ""} />

      {b.tags && b.tags.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-8 pt-6 border-t border-gray-100 dark:border-gray-800">
          {b.tags.map((tag) => (
            <span key={tag} className="text-xs bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-400 px-3 py-1 rounded-lg border border-gray-200/50 dark:border-gray-800">
              #{tag}
            </span>
          ))}
        </div>
      )}

      {more.length > 0 && (
        <section className="mt-14 border-t border-gray-100 dark:border-gray-800 pt-8">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">More health articles</h2>
          <ul className="grid sm:grid-cols-2 gap-4">
            {more.map((x) => (
              <li key={x._id}>
                <Link href={blogHref(x)} className="block p-4 rounded-2xl border border-gray-100 dark:border-gray-800 hover:border-emerald-500 transition-colors">
                  <span className="text-[10px] font-bold text-emerald-600 uppercase tracking-wider">{x.category}</span>
                  <span className="block font-semibold text-sm text-gray-900 dark:text-white mt-1">{x.title}</span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
