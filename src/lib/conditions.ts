import { cache } from "react";
import { getAllProducts, type ApiProduct } from "@/lib/seo";
import { dosageForm, parseSalt, saltLabel, saltSlug } from "@/lib/salt";
import { MIN_BRANDS } from "@/lib/saltPages";

/**
 * One page per cancer type (and one for chemotherapy supportive care), e.g.
 * /cancer/breast-cancer. People search "breast cancer medicine price",
 * "blood cancer medicine" far more than any single generic name, and no
 * product or salt page answers that.
 *
 * Each page lists the medicines *we stock* that are used for that cancer,
 * grouped by drug class, with live prices and links to the salt / product
 * pages. The groupings follow the medicines' approved indications; they are
 * deliberately general (no dosing, no regimens) and every page says that the
 * oncologist decides.
 *
 * A salt spec is matched against catalogue salt keys:
 *   "imatinib"                → any single-ingredient key containing that word
 *                               ("imatinib", "imatinib mesylate")
 *   "trifluridine+tipiracil"  → that combination (in any order)
 *   "=paclitaxel nanoparticle"→ exactly that key
 */
import { CONDITIONS, type Condition, type ConditionSection } from "@/lib/conditionsData";

export { CONDITIONS, conditionHref, type Condition, type ConditionSection } from "@/lib/conditionsData";


export type SaltEntry = {
  key: string;
  label: string;
  form: string;
  /** Cheapest first. */
  products: ApiProduct[];
  /** Salt comparison page, when the salt has one (2+ brands). */
  saltSlug?: string;
};
export type ResolvedSection = ConditionSection & { entries: SaltEntry[] };
export type ResolvedCondition = Omit<Condition, "sections"> & { sections: ResolvedSection[]; products: ApiProduct[] };

const words = (s: string) => s.split(/\s+/).filter(Boolean);
const hasWords = (haystack: string, needle: string) => {
  const w = new Set(words(haystack));
  return words(needle).every((x) => w.has(x));
};

/** Does a catalogue salt key match a spec from CONDITIONS (see header comment)? */
export function specMatches(spec: string, key: string): boolean {
  if (spec.startsWith("=")) return key === spec.slice(1);
  const want = spec.split("+");
  const have = key.split("+");
  if (want.length === have.length) return want.every((w) => have.some((h) => hasWords(h, w)));
  // "trifluridine tipiracil" written without a "+".
  return have.length === 1 && want.every((w) => hasWords(have[0], w));
}

/** Catalogue grouped by salt key; cheapest first within each. */
const getProductsBySalt = cache(async () => {
  const byKey = new Map<string, ApiProduct[]>();
  for (const p of await getAllProducts()) {
    const { key } = parseSalt(p.salt, p.dosage);
    if (!key) continue;
    byKey.set(key, [...(byKey.get(key) ?? []), p]);
  }
  for (const list of byKey.values()) list.sort((a, b) => (a.price || Infinity) - (b.price || Infinity));
  return byKey;
});

/** Pages with fewer stocked salts than this are not published. */
const MIN_SALTS = 2;

export const getConditions = cache(async (): Promise<ResolvedCondition[]> => {
  const byKey = await getProductsBySalt();
  const out: ResolvedCondition[] = [];
  for (const c of CONDITIONS) {
    const seen = new Set<string>();
    const sections = c.sections
      .map((s) => {
        const entries: SaltEntry[] = [];
        for (const spec of s.salts) {
          for (const [key, products] of byKey) {
            if (seen.has(`${s.title}|${key}`) || !specMatches(spec, key)) continue;
            seen.add(`${s.title}|${key}`);
            entries.push({
              key,
              label: saltLabel(products[0].salt, products[0].dosage),
              form: dosageForm(products.map((p) => p.name)),
              products,
              saltSlug: products.length >= MIN_BRANDS ? saltSlug(key) : undefined,
            });
          }
        }
        return { ...s, entries };
      })
      .filter((s) => s.entries.length > 0);

    const keys = new Set(sections.flatMap((s) => s.entries.map((e) => e.key)));
    if (keys.size < MIN_SALTS) continue;
    const products = [...new Map(sections.flatMap((s) => s.entries.flatMap((e) => e.products)).map((p) => [p._id, p])).values()];
    out.push({ ...c, sections, products });
  }
  return out;
});

export async function getCondition(slug: string) {
  return (await getConditions()).find((c) => c.slug === slug) ?? null;
}

/** Cancer pages that list a salt: for "Used in" links on salt pages. */
export async function conditionsForSalt(key: string) {
  return (await getConditions()).filter((c) => c.sections.some((s) => s.entries.some((e) => e.key === key)));
}

/**
 * Is this salt key a cancer medicine (listed on a cancer-type page, not only on
 * the supportive-care page)? Uses the static lists only, so product pages can
 * call it without loading the whole catalogue.
 */
export function isOncoSaltKey(key: string): boolean {
  if (!key) return false;
  return CONDITIONS.some(
    (c) => c.slug !== "chemotherapy-side-effects" && c.sections.some((s) => s.salts.some((spec) => specMatches(spec, key)))
  );
}
