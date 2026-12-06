/**
 * Salt (composition) matching for "Similar Products".
 *
 * A pharmacy "similar product" is a substitute: the same active ingredients,
 * ideally at the same strength. The previous matcher treated two products as
 * similar when they shared any single word of their salt, so "Tenofovir
 * Alafenamide" matched "Tenofovir Disoproxil Fumarate" (different drugs) and
 * single-molecule products matched combinations that merely contained them.
 * It also only looked through the ~30 products the browser happened to have
 * loaded, so real substitutes elsewhere in the catalogue were never found and
 * unrelated category products filled the slots instead.
 *
 * Salt strings in the catalogue are free text, e.g.
 *   "Imatinib mesylate (400mg)", "Cabozantinib 40mg", "Meropenem",
 *   "Sofosbuvir (400mg) + Velpatasvir (100mg)", "DOPAMINE HYDROCHLORIDE"
 * with the strength sometimes only in the separate `dosage` field.
 */

export interface SaltInfo {
  /** Sorted, normalised ingredient names joined with "+"; "" when unknown. */
  key: string;
  /** Normalised strengths (e.g. "400mg", "10000iu"), sorted; "" when unknown. */
  strength: string;
  /** Longest single word of the ingredients: the most selective search term. */
  searchTerm: string;
}

// Words that describe the salt form, grade or dosage form rather than the
// active molecule. "Imatinib mesylate" and "Imatinib" are the same medicine.
const NOISE = new Set([
  "ip", "usp", "bp", "ep", "jp", "nf",
  "hydrochloride", "hcl", "dihydrochloride", "hydrobromide", "mesylate", "mesilate",
  "besylate", "besilate", "maleate", "acetate", "tartrate", "bitartrate", "citrate",
  "fumarate", "succinate", "sulphate", "sulfate", "phosphate", "chloride", "bromide",
  "monohydrate", "dihydrate", "trihydrate", "hydrate", "anhydrous", "tosylate",
  "malate", "lactate", "gluconate", "dimesylate", "trifluoroacetate", "pamoate",
  "sodium", "potassium", "disodium", "calcium", "magnesium",
  "injection", "injections", "tablet", "tablets", "capsule", "capsules", "inj",
  "vial", "pfs", "infusion", "solution", "suspension", "powder", "lyophilized",
  "lyophilised", "for", "and", "with", "of", "the", "recombinant", "human",
  "sr", "er", "xr", "cr", "dr", "la", "md", "od", "carbonate",
  // Stray text seen in the catalogue's salt field: "Salt: Capecitabine",
  // "Imatinib mesylate (400mg) Storage", "Lapatinib 250mg tab", "6mg/ml".
  "salt", "storage", "tab", "oral", "mg", "mcg", "ml", "iu", "miu",
]);

// Spelling variants and typos, applied per word.
const WORD_ALIASES: Record<string, string> = {
  tazobactum: "tazobactam",
  alpha: "alfa",
  // Misspellings in catalogue data, so these join their salt's page.
  hydoxyurea: "hydroxyurea",
  bendamustin: "bendamustine",
  evacizumab: "bevacizumab",
  yclophosphamide: "cyclophosphamide",
};
// Whole-ingredient aliases: Indian labels write epoetin alfa both ways.
const NAME_ALIASES: Record<string, string> = {
  erythropoietin: "erythropoietin alfa",
  // Calcium folinate is leucovorin.
  folinate: "leucovorin",
};

// Grade and dosage-form words only: used when stripping salt forms too would
// leave nothing ("Calcium Acetate" is itself the active ingredient).
const FORM_WORDS = ["ip", "usp", "bp", "injection", "tablet", "tablets", "capsule", "capsules", "salt", "storage", "tab"];

const UNIT_RE = /(\d+(?:\.\d+)?)\s*(mcg|µg|ug|mg|gm|g|miu|iu|i\.u\.|units?|ml|%)(?![a-z])/gi;

function normaliseStrength(value: string, unit: string): string {
  let n = parseFloat(value);
  let u = unit.toLowerCase().replace(/\./g, "");
  if (u === "µg" || u === "ug") u = "mcg";
  if (u === "g" || u === "gm") { n *= 1000; u = "mg"; }
  if (u === "unit" || u === "units") u = "iu";
  return `${+n.toFixed(4)}${u}`;
}

function strengthsIn(text: string): string[] {
  const out: string[] = [];
  for (const m of text.matchAll(UNIT_RE)) out.push(normaliseStrength(m[1], m[2]));
  return out;
}

function ingredientName(part: string): string {
  const words = part
    .toLowerCase()
    .replace(/\([^)]*\)/g, " ")      // "(400mg)"
    .replace(UNIT_RE, " ")            // "40mg"
    .replace(/[^a-z\s-]/g, " ")
    .split(/[\s-]+/)
    .map((w) => WORD_ALIASES[w] || w)
    .filter((w) => w.length > 1);
  let kept = words.filter((w) => !NOISE.has(w));
  if (kept.length === 0) kept = words.filter((w) => !FORM_WORDS.includes(w));
  const name = kept.join(" ");
  return NAME_ALIASES[name] || name;
}

export function parseSalt(salt?: string, dosage?: string): SaltInfo {
  const text = (salt || "").trim();
  if (!text) return { key: "", strength: "", searchTerm: "" };

  // Some rows hold a paragraph of description instead of a composition.
  if (text.length > 120) return { key: "", strength: "", searchTerm: "" };

  // Ingredients are separated by "+", "&", ";", "," or "/" between words.
  // Separators inside parentheses belong to one ingredient's note
  // ("Rotavirus vaccine (live attenuated,oral)"), so blank them first.
  const parts = text
    .replace(/\([^)]*\)/g, (m) => m.replace(/[+&;,]/g, " "))
    .split(/\s*(?:\+|&|;|,|\s\/\s)\s*/)
    .map((part) => ({ name: ingredientName(part), strengths: strengthsIn(part) }))
    .filter((p) => p.name);

  // One entry per ingredient, in name order (the key must not depend on the
  // order the label lists them in).
  const byName = new Map<string, string[]>();
  for (const p of parts) if (!byName.has(p.name)) byName.set(p.name, p.strengths);
  const unique = [...byName.keys()].sort();

  // Keep each strength next to its own ingredient, so "Sofosbuvir (400mg) +
  // Velpatasvir (100mg)" reads "400mg+100mg", not the strengths sorted on
  // their own ("100mg+400mg", which pairs them with the wrong drug).
  let strength: string;
  if (unique.every((n) => byName.get(n)!.length === 1)) {
    strength = unique.map((n) => byName.get(n)![0]).join("+");
  } else {
    let strengths = strengthsIn(text);
    // Single-ingredient products often keep the strength only in `dosage`.
    if (strengths.length === 0 && unique.length === 1 && dosage) strengths = strengthsIn(dosage);
    strength = [...strengths].sort().join("+");
  }

  const words = unique.join(" ").split(" ").filter((w) => w.length > 3);
  const searchTerm = words.sort((a, b) => b.length - a.length)[0] || unique[0] || "";

  return { key: unique.join("+"), strength, searchTerm };
}

type Saltish = { id?: string | number; _id?: string; salt?: string; dosage?: string };

/**
 * Products with the same active ingredients as `target`, best first:
 * same strength before other strengths. Combinations that only contain one of
 * the ingredients are not substitutes and are left out.
 */
export function rankBySalt<T extends Saltish>(target: Saltish, candidates: T[]): T[] {
  const t = parseSalt(target.salt, target.dosage);
  if (!t.key) return [];
  const targetId = String(target.id ?? target._id ?? "");

  const scored: { p: T; score: number; i: number }[] = [];
  candidates.forEach((p, i) => {
    if (String(p.id ?? p._id ?? "") === targetId) return;
    const c = parseSalt(p.salt, p.dosage);
    if (c.key !== t.key) return;
    const sameStrength = !t.strength || !c.strength || c.strength === t.strength;
    scored.push({ p, score: sameStrength ? 2 : 1, i });
  });

  // Stable: keep the API's popularity order within a tier.
  return scored.sort((a, b) => b.score - a.score || a.i - b.i).map((s) => s.p);
}

/**
 * Clean, human-readable composition for titles: "Imatinib",
 * "Sofosbuvir + Velpatasvir". Drops the salt-form words, strengths and stray
 * text ("Storage", "Salt:") that the raw field carries. "" when unknown.
 */
export function saltLabel(salt?: string, dosage?: string): string {
  const { key } = parseSalt(salt, dosage);
  if (!key) return "";
  return key
    .split("+")
    .map((name) => name.replace(/\b[a-z]/g, (c) => c.toUpperCase()))
    .join(" + ");
}

/** URL slug for a composition key: "sofosbuvir+velpatasvir" → "sofosbuvir-velpatasvir". */
export function saltSlug(key: string): string {
  return key.replace(/[+\s]+/g, "-").replace(/[^a-z-]/g, "").replace(/-+/g, "-").replace(/^-|-$/g, "");
}

export const saltHref = (slug: string) => `/salt/${slug}`;

/** "100mg+400mg" → "100mg + 400mg"; "" stays "". */
export const strengthLabel = (strength: string) => strength.replace(/\+/g, " + ");

const FORMS = ["Tablet", "Capsule", "Injection", "Infusion", "Syrup", "Suspension", "Sachet", "Vaccine", "Cream", "Gel", "Drops"];

/** Most common dosage form among product names ("Tablet", "Injection"), or "". */
export function dosageForm(names: string[]): string {
  const counts = new Map<string, number>();
  for (const n of names) {
    const lower = n.toLowerCase();
    const form = FORMS.find((f) => lower.includes(f.toLowerCase())) ||
      (/\b(vial|pfs|prefilled)\b/i.test(n) ? "Injection" : "");
    if (form) counts.set(form, (counts.get(form) || 0) + 1);
  }
  const [best] = [...counts.entries()].sort((a, b) => b[1] - a[1]);
  // Only name a form when it describes most of the products.
  return best && best[1] >= names.length / 2 ? best[0] : "";
}
