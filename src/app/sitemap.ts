import type { MetadataRoute } from "next";
import { SITE_URL, blogPath, getAllBlogs, getAllCategories, getAllProducts, productPath } from "@/lib/seo";
import { categoryHref } from "@/lib/links";
import { saltHref } from "@/lib/salt";
import { getSaltGroups } from "@/lib/saltPages";
import { getManufacturerGroups, manufacturerHref } from "@/lib/manufacturers";
import { conditionHref, getConditions } from "@/lib/conditions";

// Regenerate hourly so new products and blog posts get picked up.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [products, blogs, categories, saltGroups] = await Promise.all([
    getAllProducts(),
    getAllBlogs(),
    getAllCategories(),
    getSaltGroups(),
  ]);
  const manufacturers = await getManufacturerGroups();
  const conditions = await getConditions();

  const staticPages: MetadataRoute.Sitemap = [
    { url: `${SITE_URL}/`, changeFrequency: "daily", priority: 1 },
    { url: `${SITE_URL}/shop`, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE_URL}/onco-medicines`, changeFrequency: "weekly", priority: 0.9 },
    { url: `${SITE_URL}/cancer`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/salt`, changeFrequency: "weekly", priority: 0.8 },
    { url: `${SITE_URL}/manufacturer`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/blog`, changeFrequency: "weekly", priority: 0.7 },
    { url: `${SITE_URL}/upload`, changeFrequency: "monthly", priority: 0.6 },
    { url: `${SITE_URL}/calculator`, changeFrequency: "monthly", priority: 0.5 },
    { url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.4 },
    { url: `${SITE_URL}/faq`, changeFrequency: "monthly", priority: 0.4 },
    { url: `${SITE_URL}/privacy`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/terms`, changeFrequency: "yearly", priority: 0.2 },
    { url: `${SITE_URL}/refund-returns`, changeFrequency: "yearly", priority: 0.2 },
  ];

  return [
    ...staticPages,
    // Every category slug in use, including ones products reference without a Category record.
    ...[...new Set([...categories.map((c) => c.slug), ...products.map((p) => p.category)])]
      .filter((slug): slug is string => !!slug)
      .map((slug) => ({
        url: `${SITE_URL}${categoryHref(slug)}`,
        changeFrequency: "weekly" as const,
        priority: 0.8,
      })),
    // Cancer-type pages ("breast cancer medicine price").
    ...conditions.map((c) => ({
      url: `${SITE_URL}${conditionHref(c.slug)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    // Generic-name price comparison pages ("imatinib price in india").
    ...[...saltGroups.values()].map((g) => ({
      url: `${SITE_URL}${saltHref(g.slug)}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
    ...[...manufacturers.values()].map((m) => ({
      url: `${SITE_URL}${manufacturerHref(m.slug)}`,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...products.map((p) => ({
      url: `${SITE_URL}${productPath(p)}`,
      lastModified: p.updatedAt,
      changeFrequency: "weekly" as const,
      priority: 0.7,
      ...(p.image ? { images: [p.image] } : {}),
    })),
    ...blogs.map((b) => ({
      url: `${SITE_URL}${blogPath(b)}`,
      lastModified: b.updatedAt || b.createdAt,
      changeFrequency: "monthly" as const,
      priority: 0.6,
      ...(b.image ? { images: [b.image] } : {}),
    })),
  ];
}
