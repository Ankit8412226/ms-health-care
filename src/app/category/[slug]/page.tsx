import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import ProductCard from "@/components/ProductCard";
import JsonLd from "@/components/JsonLd";
import { mapApiProduct } from "@/lib/products";
import { categoryHref, productHref } from "@/lib/links";
import { NOINDEX, SITE_URL, getAllCategories, getAllProducts, getProductPage, pageMetadata } from "@/lib/seo";
import { maxDiscount } from "@/lib/manufacturers";

const PER_PAGE = 24;

type Props = {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ [key: string]: string | string[] | undefined }>;
};

async function resolve({ params, searchParams }: Props) {
  const [{ slug }, sp] = await Promise.all([params, searchParams]);
  const page = Math.max(1, parseInt(typeof sp.page === "string" ? sp.page : "1", 10) || 1);
  const categories = await getAllCategories();
  const decoded = decodeURIComponent(slug);
  let category = categories.find((c) => c.slug === decoded);
  // Some products use a category slug with no Category record (e.g. "prescription").
  // Serve a page for it as long as products exist, so those products aren't orphaned.
  if (!category && (await getProductPage({ category: decoded, limit: 1 })).total > 0) {
    category = { slug: decoded, name: decoded.replace(/-/g, " ").replace(/\b\w/g, (ch) => ch.toUpperCase()) };
  }
  return { slug: decoded, page, category, categories };
}

const pathFor = (slug: string, page: number) => (page > 1 ? `${categoryHref(slug)}?page=${page}` : categoryHref(slug));
const nameOf = (c: { name?: string; slug?: string }) => c.name || c.slug || "";

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { slug, page, category } = await resolve(props);
  if (!category) return { title: "Category not found", ...NOINDEX };
  const name = nameOf(category);
  // Real best saving in this category, e.g. "Up to 93% Off" (search-result CTR).
  const off = maxDiscount((await getAllProducts()).filter((p) => p.category === slug));
  const hook = off >= 10 ? ` – Up to ${off}% Off` : "";
  return pageMetadata({
    title: `${name} Medicines Online in India${hook}${page > 1 ? ` – Page ${page}` : ""}`,
    description:
      `Buy genuine ${name.toLowerCase()} medicines online${off >= 10 ? ` at up to ${off}% off MRP` : ""}. ` +
      `✓ Cash on Delivery ✓ Free delivery above ₹1,100 ✓ Licensed pharmacy, delivery across India.`,
    path: pathFor(slug, page),
  });
}

export default async function Page(props: Props) {
  const { slug, page, category, categories } = await resolve(props);
  if (!category) notFound();

  const { data, total, pages } = await getProductPage({ category: slug, limit: PER_PAGE, page, sort: "popular" });
  if (page > 1 && data.length === 0) notFound();
  const products = data.map((p) => mapApiProduct(p as unknown as Record<string, unknown>));
  const name = nameOf(category);

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: `${name} Medicines`,
      url: `${SITE_URL}${pathFor(slug, page)}`,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: total,
        itemListElement: data.map((p, i) => ({
          "@type": "ListItem",
          position: (page - 1) * PER_PAGE + i + 1,
          url: `${SITE_URL}${productHref(p)}`,
          name: p.name,
        })),
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Shop", item: `${SITE_URL}/shop` },
        { "@type": "ListItem", position: 3, name, item: `${SITE_URL}${categoryHref(slug)}` },
      ],
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <JsonLd data={jsonLd} />

      <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs text-gray-500 mb-6">
        <Link href="/" className="hover:text-emerald-600">Home</Link>
        <span>/</span>
        <Link href="/shop" className="hover:text-emerald-600">Shop</Link>
        <span>/</span>
        <span className="text-gray-700 dark:text-gray-300 capitalize">{name}</span>
      </nav>

      <header className="mb-8 max-w-3xl">
        <h1 className="text-2xl sm:text-3xl font-black text-gray-900 dark:text-white capitalize">
          {name} Medicines{page > 1 ? ` – Page ${page}` : ""}
        </h1>
        <p className="mt-3 text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
          {category.description ||
            `Browse ${total} genuine ${name.toLowerCase()} medicines sourced directly from licensed manufacturers and distributors. Prescription medicines are dispensed only after verification by our pharmacists, and temperature-sensitive products ship with cold-chain packaging.`}
        </p>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
        {products.map((p) => (
          <ProductCard key={p.id} product={p} />
        ))}
      </div>

      {pages > 1 && (
        <nav aria-label="Pagination" className="flex flex-wrap items-center justify-center gap-2 mt-10">
          {page > 1 && (
            <Link href={pathFor(slug, page - 1)} rel="prev" className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm">
              ← Previous
            </Link>
          )}
          {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
            <Link
              key={n}
              href={pathFor(slug, n)}
              aria-current={n === page ? "page" : undefined}
              className={`px-3 py-1.5 rounded-lg text-sm border ${
                n === page ? "bg-emerald-600 text-white border-emerald-600" : "border-gray-200 dark:border-gray-700"
              }`}
            >
              {n}
            </Link>
          ))}
          {page < pages && (
            <Link href={pathFor(slug, page + 1)} rel="next" className="px-3 py-1.5 rounded-lg border border-gray-200 dark:border-gray-700 text-sm">
              Next →
            </Link>
          )}
        </nav>
      )}

      <section className="mt-14 border-t border-gray-100 dark:border-gray-800 pt-8">
        <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Browse other categories</h2>
        <ul className="flex flex-wrap gap-2">
          {categories
            .filter((c) => c.slug && c.slug !== slug)
            .map((c) => (
              <li key={c.slug}>
                <Link
                  href={categoryHref(c.slug!)}
                  className="inline-block px-3 py-1.5 rounded-full text-xs font-semibold bg-gray-50 dark:bg-gray-900 border border-gray-200 dark:border-gray-800 hover:border-emerald-500 capitalize"
                >
                  {nameOf(c)}
                </Link>
              </li>
            ))}
        </ul>
      </section>
    </div>
  );
}
