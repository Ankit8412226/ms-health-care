import { cache } from "react";
import { getAllProducts, type ApiProduct } from "@/lib/seo";

/**
 * One page per manufacturer, e.g. /manufacturer/hetero-healthcare.
 *
 * Targets "<company> medicines", "<company> cancer medicines price list"
 * searches. The catalogue spells the same company many ways ("Hetero
 * Healthcare Ltd", "HETERO HEALTHCARE LTD", "Hetero healthcare limited"),
 * so names are normalised to one key and one page.
 */

// Company-form words that don't distinguish one manufacturer from another.
const SUFFIXES = new Set(["ltd", "limited", "pvt", "private", "inc", "llp", "co", "company", "corp", "corporation"]);

const words = (name: string) =>
  name
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/['’]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .split(" ")
    .filter((w) => w && !SUFFIXES.has(w));

/** Spacing-insensitive identity: "Samarth lifesciences" = "Samarth Life Sciences". */
export const manufacturerKey = (name?: string) => words(name || "").join("");

export const manufacturerHref = (slug: string) => `/manufacturer/${slug}`;

/** "HETERO HEALTHCARE LTD" → "Hetero Healthcare"; keeps short acronyms ("GLS", "RPG"). */
function displayName(variant: string): string {
  const kept = variant
    .replace(/[,.]?\s*\b(pvt|private|ltd|limited|inc|llp)\b\.?/gi, "")
    .replace(/\s+/g, " ")
    .trim();
  const shouting = kept === kept.toUpperCase();
  return kept
    .split(" ")
    .map((w) => (shouting && w.length > 3 ? w[0] + w.slice(1).toLowerCase() : w))
    .join(" ");
}

export type ManufacturerGroup = { slug: string; key: string; name: string; products: ApiProduct[] };

/** Fewer products than this would make a thin page. */
export const MIN_PRODUCTS = 3;

export const getManufacturerGroups = cache(async (): Promise<Map<string, ManufacturerGroup>> => {
  const byKey = new Map<string, { products: ApiProduct[]; variants: Map<string, number> }>();
  for (const p of await getAllProducts()) {
    const raw = (p.manufacturer || "").trim();
    const key = manufacturerKey(raw);
    if (!key) continue;
    const entry = byKey.get(key) ?? { products: [] as ApiProduct[], variants: new Map<string, number>() };
    entry.products.push(p);
    entry.variants.set(raw, (entry.variants.get(raw) || 0) + 1);
    byKey.set(key, entry);
  }

  const out = new Map<string, ManufacturerGroup>();
  for (const [key, { products, variants }] of byKey) {
    if (products.length < MIN_PRODUCTS) continue;
    // Name the page after the spelling most products use.
    const [common] = [...variants.entries()].sort((a, b) => b[1] - a[1])[0];
    const name = displayName(common);
    const slug = words(name).join("-");
    if (!slug || out.has(slug)) continue;
    out.set(slug, {
      slug,
      key,
      name,
      products: [...products].sort((a, b) => (a.name || "").localeCompare(b.name || "")),
    });
  }
  return out;
});

export async function getManufacturer(slug: string) {
  return (await getManufacturerGroups()).get(slug) ?? null;
}

/** The manufacturer page a product belongs to, if one exists. */
export async function manufacturerOf(p: Pick<ApiProduct, "manufacturer">) {
  const key = manufacturerKey(p.manufacturer);
  if (!key) return null;
  for (const g of (await getManufacturerGroups()).values()) if (g.key === key) return g;
  return null;
}

/** Highest whole-percent discount off MRP across products (0 when none). */
export function maxDiscount(products: ApiProduct[]): number {
  let best = 0;
  for (const p of products) {
    const mrp = p.regularPrice ?? 0;
    const price = p.price ?? 0;
    if (mrp > price && price > 0) best = Math.max(best, Math.floor(((mrp - price) / mrp) * 100));
  }
  return best;
}
