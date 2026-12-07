import type { ApiProduct } from "@/lib/seo";
import { parseSalt, saltLabel } from "@/lib/salt";
import { getSaltInfo, REVIEWED_BY } from "@/lib/saltInfo";

/**
 * What the product page's Description / Uses / How to use / Side effects
 * tabs show. Built on the server from the product's own text, filled in or
 * replaced by the salt's monograph (src/lib/saltInfo.ts) where the catalogue
 * text is missing, boilerplate or written for a different medicine.
 */
export type ProductContent = {
  saltLabel: string;
  description: string[];
  uses: string[];
  howItWorks: string;
  howToUse: string;
  precautions: string[];
  sideEffects: string[];
  /** Free-text side-effect note when it could not be split into a list. */
  sideEffectsNote: string;
  reviewedBy: string;
};

const BOILERPLATE = [
  /^effective clinical formulation/i,
  /^consult your doctor\.?$/i,
  /^no description available/i,
  /^n\/?a\.?$/i,
];
const isBoilerplate = (s?: string) => !s || s.trim().split(/\s+/).length < 4 || BOILERPLATE.some((r) => r.test(s.trim()));

/** How-to-use text by dosage form, from the product name. No doses. */
export function formHowToUse(name: string): string {
  const n = name.toLowerCase();
  if (/injection|infusion|vial|pfs|prefilled|\biu\b|miu|inj\b/.test(n))
    return "This medicine is given as an injection by a doctor or nurse, or by yourself only after proper training. Your doctor decides the dose and how often it is given. Store it exactly as written on the pack.";
  if (/syrup|suspension|solution|drops/.test(n))
    return "Measure each dose with the measuring cup or syringe provided, not a kitchen spoon. Shake well before use if the label says so, and take it as your doctor has prescribed.";
  if (/sachet|powder|granule/.test(n))
    return "Mix the contents in water or as directed on the pack and take it straight away, as your doctor has prescribed.";
  if (/spray/.test(n)) return "Use the spray exactly as your doctor has shown you, and follow the instructions on the pack.";
  if (/cream|gel|ointment|lotion/.test(n)) return "Apply a thin layer to the affected area as directed by your doctor. Wash your hands before and after use.";
  return "Take it exactly as your doctor has prescribed, at the same time each day. Swallow it whole with a glass of water; do not crush, chew or break it unless your doctor tells you to. Do not stop taking it or change the dose on your own.";
}

const norm = (s?: string) => (s || "").toLowerCase().replace(/[^a-z0-9]+/g, " ");

/**
 * Does the catalogue description talk about this product? It must name the
 * brand (first 5 letters, so "Floricot"/"Floricort" still match) or one of
 * the salt's words. Some rows carry the text of a different medicine.
 */
export function describesProduct(p: Pick<ApiProduct, "name" | "salt" | "dosage" | "description">): boolean {
  const d = norm(p.description);
  if (isBoilerplate(p.description)) return false;
  const brand = norm(p.name).trim().split(" ")[0] || "";
  if (brand.length >= 3 && d.includes(brand.slice(0, Math.min(5, brand.length)))) return true;
  const words = parseSalt(p.salt, p.dosage).key.split(/[+\s]/).filter((w) => w.length > 4);
  return words.some((w) => d.includes(w));
}

/** "Most side effects … Common side effects of X  Nausea  Vomiting" → ["Nausea", "Vomiting"]. */
function splitSideEffects(list: string[] = []): { items: string[]; note: string } {
  const items: string[] = [];
  let note = "";
  for (const raw of list) {
    const s = raw.trim();
    if (!s) continue;
    const m = s.match(/common side effects of\s+\S+\s+(.*)$/i);
    if (!m) {
      if (s.split(/\s+/).length <= 8) items.push(s);
      else note = s;
      continue;
    }
    const parts = m[1].split(/\s{2,}/).map((x) => x.trim()).filter(Boolean);
    if (parts.length >= 2) items.push(...parts);
    else if (!/no common side effects/i.test(m[1])) note = s;
  }
  return { items: items.filter((x) => !/no common side effects/i.test(x)), note };
}

export function buildProductContent(p: ApiProduct): ProductContent {
  const { key } = parseSalt(p.salt, p.dosage);
  const label = saltLabel(p.salt, p.dosage);
  const info = getSaltInfo(key);
  const own = describesProduct(p)
    ? (p.description || "")
        .split(/\n+/)
        .map((x) => x.trim())
        .filter(Boolean)
        // Shown under its own heading below when the salt has a monograph.
        .filter((x) => !(info?.howItWorks && /^how it works:/i.test(x)))
    : [];

  const contains = label ? `${p.name} contains ${label}.` : "";
  const description = own.length
    ? own
    : info
      ? [contains, info.summary].filter(Boolean)
      : [
          `${contains} It is a prescription medicine; use it only as advised by your doctor, who decides whether it is right for you and how it should be taken.`.trim(),
        ];

  const { items, note } = splitSideEffects(p.sideEffects);
  const genericHowTo = isBoilerplate(p.howToUse) || /^take (it )?as prescribed/i.test(p.howToUse || "");

  return {
    saltLabel: label,
    description,
    uses: info?.uses ?? (isBoilerplate(p.benefits) ? [] : [p.benefits!]),
    howItWorks: info?.howItWorks ?? "",
    howToUse: info?.howToUse ?? (genericHowTo ? formHowToUse(p.name) : p.howToUse!),
    precautions: info?.precautions ?? [],
    sideEffects: info?.sideEffects ?? items,
    sideEffectsNote: info ? "" : note,
    reviewedBy: info ? REVIEWED_BY : "",
  };
}
