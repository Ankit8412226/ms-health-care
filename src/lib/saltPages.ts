import { cache } from "react";
import { getAllProducts, type ApiProduct } from "@/lib/seo";
import { dosageForm, parseSalt, saltLabel, saltSlug } from "@/lib/salt";

/**
 * One page per active ingredient (generic), e.g. /salt/imatinib.
 *
 * Indian medicine searches are mostly generic name + price ("imatinib 400 mg
 * price in india", "tenofovir tablet price"), which a brand's product page
 * does not answer. These pages compare every brand of a composition, by
 * strength, with live catalogue prices.
 *
 * Only compositions with at least two brands get a page: a single product
 * would duplicate its own product page.
 */
export type StrengthGroup = { strength: string; products: ApiProduct[] };
export type SaltGroup = {
  slug: string;
  key: string;
  label: string;
  form: string;
  products: ApiProduct[];
  /** Cheapest first within each strength; strengths in ascending order. */
  strengths: StrengthGroup[];
};

export const MIN_BRANDS = 2;

const strengthValue = (s: string) => parseFloat(s) || Number.MAX_SAFE_INTEGER;

export const getSaltGroups = cache(async (): Promise<Map<string, SaltGroup>> => {
  const byKey = new Map<string, ApiProduct[]>();
  for (const p of await getAllProducts()) {
    const { key } = parseSalt(p.salt, p.dosage);
    if (!key) continue;
    const list = byKey.get(key);
    if (list) list.push(p);
    else byKey.set(key, [p]);
  }

  const out = new Map<string, SaltGroup>();
  for (const [key, products] of byKey) {
    if (products.length < MIN_BRANDS) continue;
    const slug = saltSlug(key);
    if (!slug || out.has(slug)) continue;

    const byStrength = new Map<string, ApiProduct[]>();
    for (const p of products) {
      const s = parseSalt(p.salt, p.dosage).strength;
      const list = byStrength.get(s);
      if (list) list.push(p);
      else byStrength.set(s, [p]);
    }
    const strengths = [...byStrength.entries()]
      .map(([strength, list]) => ({
        strength,
        products: [...list].sort((a, b) => (a.price || Infinity) - (b.price || Infinity)),
      }))
      // Known strengths ascending; unknown ("") last.
      .sort((a, b) => (a.strength ? 0 : 1) - (b.strength ? 0 : 1) || strengthValue(a.strength) - strengthValue(b.strength));

    out.set(slug, {
      slug,
      key,
      label: saltLabel(products[0].salt, products[0].dosage),
      form: dosageForm(products.map((p) => p.name)),
      products,
      strengths,
    });
  }
  return out;
});

export async function getSaltGroup(slug: string): Promise<SaltGroup | null> {
  return (await getSaltGroups()).get(slug) ?? null;
}

/** Lowest priced product with a real price (price 0 means "not set"). */
export const cheapest = (list: ApiProduct[]) =>
  list.filter((p) => (p.price ?? 0) > 0).sort((a, b) => (a.price ?? 0) - (b.price ?? 0))[0];
