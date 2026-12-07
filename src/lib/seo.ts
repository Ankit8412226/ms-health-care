import type { Metadata } from "next";
import { blogHref, productHref } from "@/lib/links";

export const SITE_URL = "https://www.oncolifeindia.com";
export const SITE_NAME = "Onco Life India";
export const DEFAULT_OG_IMAGE = `${SITE_URL}/og-image.jpg`;

// Server-side API base. Mirrors the client convention in AppContext.
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

/** How long (seconds) server-fetched SEO data is cached before revalidating. */
export const SEO_REVALIDATE = 3600;

export type ApiProduct = {
  _id: string;
  name: string;
  slug?: string;
  shortDescription?: string;
  description?: string;
  benefits?: string;
  howToUse?: string;
  sideEffects?: string[];
  storage?: string;
  price?: number;
  regularPrice?: number;
  category?: string;
  categoryName?: string;
  brand?: string;
  manufacturer?: string;
  image?: string;
  images?: { src?: string }[];
  salt?: string;
  dosage?: string;
  packSize?: string;
  prescriptionRequired?: boolean;
  rating?: number;
  reviewCount?: number;
  updatedAt?: string;
};

export type ApiBlog = {
  _id: string;
  title: string;
  slug?: string;
  category?: string;
  author?: string;
  image?: string;
  desc?: string;
  tags?: string[];
  content?: string;
  readTime?: string;
  createdAt?: string;
  updatedAt?: string;
};

export type ApiCategory = { slug?: string; name?: string; description?: string; updatedAt?: string };

async function apiGet<T>(path: string): Promise<T | null> {
  try {
    const res = await fetch(`${API_URL}${path}`, { next: { revalidate: SEO_REVALIDATE } });
    if (!res.ok) return null;
    return (await res.json()) as T;
  } catch {
    // SEO data is best-effort: never break a page render because the API is down.
    return null;
  }
}

/**
 * One product, or null when the API says it does not exist (404/400).
 *
 * Any other failure (API down, timeout, 5xx) throws instead of returning
 * null: a null here makes the page a 404, and during an ISR refresh that
 * would replace a good cached product page with "not found" and get it
 * dropped from Google. Throwing keeps the last good page.
 */
export async function getProduct(idOrSlug: string): Promise<ApiProduct | null> {
  const res = await fetch(`${API_URL}/products/${encodeURIComponent(idOrSlug)}`, {
    next: { revalidate: SEO_REVALIDATE },
  });
  if (res.status === 404 || res.status === 400) return null;
  if (!res.ok) throw new Error(`Product API responded ${res.status}`);
  const json = (await res.json()) as { data?: ApiProduct };
  return json?.data ?? null;
}

export async function getBlog(idOrSlug: string): Promise<ApiBlog | null> {
  const json = await apiGet<{ data?: ApiBlog }>(`/blogs/${encodeURIComponent(idOrSlug)}`);
  return json?.data ?? null;
}

/** Walks the paginated products endpoint (API caps limit at 100). */
export async function getAllProducts(): Promise<ApiProduct[]> {
  const out: ApiProduct[] = [];
  for (let page = 1; page <= 200; page++) {
    const json = await apiGet<{ data?: ApiProduct[]; pages?: number }>(
      `/products?limit=100&page=${page}`
    );
    if (!json?.data?.length) break;
    out.push(...json.data);
    if (json.pages && page >= json.pages) break;
  }
  return out;
}

export async function getAllBlogs(): Promise<ApiBlog[]> {
  const json = await apiGet<{ data?: ApiBlog[] }>(`/blogs?limit=100`);
  return json?.data ?? [];
}

export type ProductPage = { data: ApiProduct[]; total: number; pages: number };

/** One page of products, optionally filtered (category / search). */
export async function getProductPage(params: Record<string, string | number>): Promise<ProductPage> {
  const qs = new URLSearchParams(Object.entries(params).map(([k, v]) => [k, String(v)]));
  const json = await apiGet<{ data?: ApiProduct[]; total?: number; pages?: number }>(`/products?${qs}`);
  return { data: json?.data ?? [], total: json?.total ?? 0, pages: json?.pages ?? 0 };
}

export async function getAllCategories(): Promise<ApiCategory[]> {
  const json = await apiGet<{ data?: ApiCategory[] }>(`/categories`);
  return json?.data ?? [];
}

export const productPath = (p: Pick<ApiProduct, "_id" | "slug">) => productHref(p);
export const blogPath = (b: Pick<ApiBlog, "_id" | "slug">) => blogHref(b);

/** Trim to a meta-description-friendly length on a word boundary. */
export function clip(text: string | undefined, max = 158): string {
  const clean = (text || "").replace(/[#*_`>\[\]]/g, "").replace(/\s+/g, " ").trim();
  if (clean.length <= max) return clean;
  return clean.slice(0, clean.lastIndexOf(" ", max - 1)).replace(/[,.;:\-–\s]+$/, "") + "…";
}

/** Self-referencing hreflang: the site is English for India and the default for everyone else. */
export const hreflang = (path: string) => ({ "en-IN": path, "x-default": path });

/** Build page metadata with consistent canonical / OG / Twitter fields. */
export function pageMetadata({
  title,
  description,
  path,
  image = DEFAULT_OG_IMAGE,
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article";
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path, languages: hreflang(path) },
    openGraph: { type, url: path, siteName: SITE_NAME, locale: "en_IN", title, description, images: [image] },
    twitter: { card: "summary_large_image", title, description, images: [image] },
  };
}

/** For pages that must never appear in search results. */
export const NOINDEX: Metadata = { robots: { index: false, follow: false } };
