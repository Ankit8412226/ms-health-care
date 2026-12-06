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
export type ConditionSection = { title: string; note: string; salts: string[] };
export type Condition = {
  slug: string;
  name: string;
  /** Short form used in links and chips. */
  short: string;
  /** <title> when "{name} Medicines – Price in India" would be too long. */
  title?: string;
  intro: string[];
  sections: ConditionSection[];
};

export const CONDITIONS: Condition[] = [
  {
    slug: "breast-cancer",
    name: "Breast Cancer",
    short: "Breast",
    intro: [
      "Breast cancer is the most common cancer among women in India. Treatment depends on the type of breast cancer — mainly whether it is hormone receptor-positive (HR+), HER2-positive or triple-negative — and on its stage.",
      "Most patients receive a combination of surgery, radiotherapy and medicines. The medicines below are grouped by how they work; your oncologist chooses the combination based on your tumour's receptor status and test results.",
    ],
    sections: [
      {
        title: "Hormone therapy",
        note: "For hormone receptor-positive (HR+) breast cancer. They block oestrogen or lower its levels.",
        salts: ["tamoxifen", "anastrozole", "letrozole", "exemestane", "fulvestrant"],
      },
      {
        title: "Targeted therapy",
        note: "CDK4/6, mTOR and PARP inhibitors, usually given along with hormone therapy or for specific gene changes (such as BRCA).",
        salts: ["palbociclib", "everolimus", "olaparib"],
      },
      {
        title: "HER2-targeted therapy",
        note: "For HER2-positive breast cancer.",
        salts: ["trastuzumab", "pertuzumab", "lapatinib", "tucatinib"],
      },
      {
        title: "Chemotherapy",
        note: "Used before or after surgery and for advanced disease, often in combination.",
        salts: [
          "=paclitaxel", "=paclitaxel nanoparticle", "docetaxel", "doxorubicin", "epirubicin", "cyclophosphamide", "capecitabine",
          "gemcitabine", "eribulin", "vinorelbine", "carboplatin", "fluorouracil", "methotrexate",
        ],
      },
      {
        title: "Bone health",
        note: "Used to protect bones when cancer has spread to the bone.",
        salts: ["zoledronic acid", "denosumab"],
      },
    ],
  },
  {
    slug: "prostate-cancer",
    name: "Prostate Cancer",
    short: "Prostate",
    intro: [
      "Prostate cancer is one of the most common cancers in older men. Its growth is driven by male hormones (androgens), so most medicines for prostate cancer lower androgen levels or block their effect.",
      "Treatment depends on the stage, the PSA level and whether the cancer still responds to hormone therapy. The medicines below are grouped by how they work.",
    ],
    sections: [
      {
        title: "Androgen deprivation therapy (ADT)",
        note: "Injections or tablets that lower testosterone production.",
        salts: ["leuprolide", "triptorelin", "degarelix", "relugolix", "buserelin"],
      },
      {
        title: "Androgen receptor & androgen synthesis inhibitors",
        note: "Block the action or production of androgens; often combined with ADT.",
        salts: ["abiraterone", "enzalutamide", "apalutamide", "bicalutamide", "flutamide"],
      },
      {
        title: "PARP inhibitors",
        note: "For metastatic prostate cancer with specific gene changes (such as BRCA).",
        salts: ["olaparib", "rucaparib"],
      },
      {
        title: "Chemotherapy",
        note: "Used for advanced or hormone-resistant prostate cancer.",
        salts: ["docetaxel", "estramustine"],
      },
      {
        title: "Bone health",
        note: "Used to protect bones when cancer has spread to the bone.",
        salts: ["zoledronic acid", "denosumab"],
      },
    ],
  },
  {
    slug: "lung-cancer",
    name: "Lung Cancer",
    short: "Lung",
    intro: [
      "Lung cancer is broadly divided into non-small cell lung cancer (NSCLC), which is the most common type, and small cell lung cancer (SCLC). Treatment depends on the type, the stage and the results of gene tests such as EGFR.",
      "Patients whose tumour has an EGFR mutation are often treated with targeted tablets; others usually receive chemotherapy, sometimes combined with other medicines.",
    ],
    sections: [
      {
        title: "EGFR-targeted therapy",
        note: "Tablets for NSCLC with an EGFR mutation.",
        salts: ["gefitinib", "erlotinib", "afatinib"],
      },
      {
        title: "Chemotherapy",
        note: "Used for both NSCLC and SCLC, usually as a combination of two medicines.",
        salts: [
          "pemetrexed", "=paclitaxel", "=paclitaxel nanoparticle", "docetaxel", "gemcitabine", "vinorelbine", "carboplatin", "cisplatin",
          "etoposide", "topotecan",
        ],
      },
      {
        title: "Anti-angiogenic therapy",
        note: "Blocks the blood supply that tumours need to grow; combined with chemotherapy.",
        salts: ["bevacizumab"],
      },
    ],
  },
  {
    slug: "blood-cancer",
    name: "Blood Cancer (Leukaemia)",
    short: "Blood cancer",
    intro: [
      "Leukaemia is a cancer of the blood and bone marrow. The main types are chronic myeloid leukaemia (CML), acute myeloid leukaemia (AML), acute lymphoblastic leukaemia (ALL) and chronic lymphocytic leukaemia (CLL), and each is treated differently.",
      "The medicines below are grouped by the type of leukaemia they are mainly used for. Lymphoma and multiple myeloma, which are also blood cancers, have their own pages.",
    ],
    sections: [
      {
        title: "Chronic myeloid leukaemia (CML)",
        note: "Tyrosine kinase inhibitor (TKI) tablets taken long-term; imatinib and dasatinib are also used in Philadelphia-positive ALL.",
        salts: ["imatinib", "dasatinib", "nilotinib", "bosutinib", "hydroxyurea"],
      },
      {
        title: "Acute myeloid leukaemia (AML) & MDS",
        note: "Chemotherapy and hypomethylating agents; arsenic trioxide is used in acute promyelocytic leukaemia (APL).",
        salts: ["cytarabine", "azacitidine", "decitabine", "arsenic trioxide"],
      },
      {
        title: "Acute lymphoblastic leukaemia (ALL)",
        note: "Given in phases (induction, consolidation, maintenance), mostly as combinations.",
        salts: ["asparaginase", "pegaspargase", "=peg asparaginase+polyethylene glycol asparaginase", "methotrexate", "mercaptopurine", "vincristine"],
      },
      {
        title: "Chronic lymphocytic leukaemia (CLL) & other chronic leukaemias",
        note: "Targeted tablets, chemotherapy and antibodies; cladribine is used in hairy cell leukaemia.",
        salts: ["ibrutinib", "acalabrutinib", "chlorambucil", "bendamustine", "fludarabine", "rituximab", "cladribine"],
      },
    ],
  },
  {
    slug: "multiple-myeloma",
    name: "Multiple Myeloma",
    short: "Myeloma",
    intro: [
      "Multiple myeloma is a cancer of plasma cells in the bone marrow. It is usually treated with a combination of medicines from different groups, and some patients go on to a stem cell transplant.",
      "Because myeloma weakens bones, bone-protecting medicines are also commonly prescribed.",
    ],
    sections: [
      {
        title: "Proteasome inhibitors",
        note: "Injections that are a backbone of most myeloma combinations.",
        salts: ["bortezomib", "carfilzomib"],
      },
      {
        title: "Immunomodulatory drugs",
        note: "Capsules used for initial treatment, maintenance and relapse.",
        salts: ["lenalidomide", "pomalidomide", "thalidomide"],
      },
      {
        title: "Chemotherapy & steroids",
        note: "Used in combinations and before stem cell transplant.",
        salts: ["melphalan", "cyclophosphamide", "dexamethasone"],
      },
      {
        title: "Supportive medicines",
        note: "Bone protection, and stem cell mobilisation before transplant.",
        salts: ["zoledronic acid", "denosumab", "plerixafor"],
      },
    ],
  },
  {
    slug: "lymphoma",
    name: "Lymphoma",
    short: "Lymphoma",
    intro: [
      "Lymphoma is a cancer of the lymphatic system. It is divided into Hodgkin lymphoma and non-Hodgkin lymphoma (NHL), and NHL has many sub-types that are treated differently.",
      "Treatment is usually a combination of chemotherapy with an antibody such as rituximab, or targeted tablets for some sub-types.",
    ],
    sections: [
      {
        title: "Antibody & targeted therapy",
        note: "Rituximab for CD20-positive lymphomas; BTK inhibitors for sub-types such as mantle cell lymphoma.",
        salts: ["rituximab", "ibrutinib", "acalabrutinib"],
      },
      {
        title: "Chemotherapy for non-Hodgkin lymphoma",
        note: "Commonly given as combinations together with rituximab.",
        salts: ["cyclophosphamide", "=doxorubicin", "vincristine", "bendamustine", "chlorambucil"],
      },
      {
        title: "Chemotherapy for Hodgkin lymphoma",
        note: "Used in standard Hodgkin lymphoma combinations.",
        salts: ["bleomycin", "dacarbazine", "procarbazine"],
      },
      {
        title: "Stem cell transplant support",
        note: "Mobilises stem cells for collection before transplant.",
        salts: ["plerixafor"],
      },
    ],
  },
  {
    slug: "liver-cancer",
    name: "Liver Cancer",
    short: "Liver",
    intro: [
      "Hepatocellular carcinoma (HCC) is the most common type of primary liver cancer. Early cancer may be treated with surgery or local procedures; advanced cancer is treated with medicines.",
      "The targeted medicines below are taken as tablets or given as infusions, depending on the medicine.",
    ],
    sections: [
      {
        title: "Targeted therapy",
        note: "Multi-kinase inhibitor tablets for advanced liver cancer.",
        salts: ["sorafenib", "lenvatinib", "regorafenib", "cabozantinib"],
      },
      {
        title: "Anti-angiogenic therapy",
        note: "Given as an infusion in combination with immunotherapy.",
        salts: ["bevacizumab"],
      },
    ],
  },
  {
    slug: "kidney-cancer",
    name: "Kidney Cancer",
    short: "Kidney",
    intro: [
      "Renal cell carcinoma (RCC) is the most common type of kidney cancer. Surgery is the main treatment for early cancer; advanced or spread cancer is treated with targeted medicines, alone or with immunotherapy.",
    ],
    sections: [
      {
        title: "Targeted therapy",
        note: "Tablets that block the signals tumours use to grow.",
        salts: ["sunitinib", "pazopanib", "axitinib", "cabozantinib", "lenvatinib", "everolimus", "sorafenib"],
      },
      {
        title: "Anti-angiogenic therapy",
        note: "Given as an infusion.",
        salts: ["bevacizumab"],
      },
    ],
  },
  {
    slug: "colorectal-cancer",
    name: "Colorectal Cancer",
    short: "Colorectal",
    intro: [
      "Colorectal cancer affects the colon or rectum. Medicines are used after surgery to lower the chance of the cancer coming back, and to control advanced cancer.",
      "Most treatment combines a fluoropyrimidine (fluorouracil or capecitabine) with oxaliplatin or irinotecan, sometimes with a targeted medicine.",
    ],
    sections: [
      {
        title: "Chemotherapy",
        note: "Used alone or in combinations.",
        salts: [
          "capecitabine", "fluorouracil", "leucovorin", "oxaliplatin", "irinotecan",
          "trifluridine+tipiracil", "tegafur+uracil",
        ],
      },
      {
        title: "Targeted therapy",
        note: "For advanced colorectal cancer.",
        salts: ["bevacizumab", "regorafenib"],
      },
    ],
  },
  {
    slug: "stomach-cancer",
    name: "Stomach Cancer",
    short: "Stomach",
    intro: [
      "Stomach (gastric) cancer is often found at an advanced stage. Medicines are given before and after surgery, or on their own when surgery is not possible.",
      "Treatment is usually chemotherapy combinations; HER2-positive stomach cancer may also be treated with trastuzumab.",
    ],
    sections: [
      {
        title: "Chemotherapy",
        note: "Usually given as combinations of two or three medicines.",
        salts: [
          "capecitabine", "oxaliplatin", "docetaxel", "fluorouracil", "leucovorin", "cisplatin", "=paclitaxel",
          "gimeracil+oteracil+tegafur", "trifluridine+tipiracil",
        ],
      },
      {
        title: "HER2-targeted therapy",
        note: "For HER2-positive stomach cancer.",
        salts: ["=trastuzumab"],
      },
    ],
  },
  {
    slug: "ovarian-cancer",
    name: "Ovarian Cancer",
    short: "Ovarian",
    intro: [
      "Ovarian cancer is usually treated with surgery followed by chemotherapy. Patients with BRCA mutations or certain other test results may then take a PARP inhibitor as maintenance treatment.",
    ],
    sections: [
      {
        title: "PARP inhibitors",
        note: "Tablets used as maintenance after chemotherapy, especially with BRCA mutations.",
        salts: ["olaparib", "rucaparib"],
      },
      {
        title: "Chemotherapy",
        note: "Platinum-based combinations are the standard first treatment.",
        salts: ["carboplatin", "cisplatin", "=paclitaxel", "gemcitabine", "doxorubicin", "topotecan"],
      },
      {
        title: "Anti-angiogenic therapy",
        note: "Given with chemotherapy and as maintenance.",
        salts: ["bevacizumab"],
      },
    ],
  },
  {
    slug: "cervical-cancer",
    name: "Cervical Cancer",
    short: "Cervical",
    intro: [
      "Cervical cancer is one of the most common cancers among women in India. Early cancer is treated with surgery or radiotherapy; chemotherapy is often given along with radiotherapy and for advanced cancer.",
    ],
    sections: [
      {
        title: "Chemotherapy",
        note: "Cisplatin is commonly given with radiotherapy; combinations are used for advanced cancer.",
        salts: ["cisplatin", "carboplatin", "=paclitaxel", "topotecan"],
      },
      {
        title: "Anti-angiogenic therapy",
        note: "Added to chemotherapy for advanced cervical cancer.",
        salts: ["bevacizumab"],
      },
    ],
  },
  {
    slug: "head-and-neck-cancer",
    name: "Head and Neck Cancer",
    short: "Head & neck",
    intro: [
      "Head and neck cancers include cancers of the mouth, tongue, throat and voice box, and are among the most common cancers in men in India. Treatment combines surgery, radiotherapy and chemotherapy.",
    ],
    sections: [
      {
        title: "Chemotherapy",
        note: "Often given with radiotherapy, or as combinations for advanced cancer.",
        salts: ["cisplatin", "carboplatin", "docetaxel", "=paclitaxel", "fluorouracil", "methotrexate"],
      },
    ],
  },
  {
    slug: "brain-cancer",
    name: "Brain Tumour",
    short: "Brain",
    intro: [
      "Gliomas, including glioblastoma, are the most common primary brain cancers in adults. Treatment usually combines surgery, radiotherapy and chemotherapy.",
    ],
    sections: [
      {
        title: "Chemotherapy",
        note: "Temozolomide is given with and after radiotherapy for glioblastoma; the others are used for other gliomas or recurrence.",
        salts: ["temozolomide", "lomustine", "carmustine", "procarbazine"],
      },
      {
        title: "Anti-angiogenic therapy",
        note: "Used for recurrent glioblastoma.",
        salts: ["bevacizumab"],
      },
    ],
  },
  {
    slug: "pancreatic-cancer",
    name: "Pancreatic Cancer",
    short: "Pancreatic",
    intro: [
      "Pancreatic cancer is usually treated with chemotherapy, before or after surgery or on its own for advanced cancer. A small group of patients with BRCA mutations may take a PARP inhibitor as maintenance.",
    ],
    sections: [
      {
        title: "Chemotherapy",
        note: "Gemcitabine-based or fluorouracil-based combinations.",
        salts: [
          "gemcitabine", "=paclitaxel nanoparticle", "irinotecan", "oxaliplatin", "fluorouracil", "leucovorin",
          "capecitabine",
        ],
      },
      {
        title: "Targeted therapy",
        note: "For specific patients, based on test results.",
        salts: ["erlotinib", "olaparib"],
      },
    ],
  },
  {
    slug: "thyroid-cancer",
    name: "Thyroid Cancer",
    short: "Thyroid",
    intro: [
      "Most thyroid cancers are treated with surgery and radioactive iodine. Targeted tablets are used when the cancer is advanced and no longer responds to radioactive iodine.",
    ],
    sections: [
      {
        title: "Targeted therapy",
        note: "Multi-kinase inhibitor tablets for advanced thyroid cancer.",
        salts: ["lenvatinib", "sorafenib", "cabozantinib"],
      },
    ],
  },
  {
    slug: "bladder-cancer",
    name: "Bladder Cancer",
    short: "Bladder",
    intro: [
      "Early bladder cancer is often treated with medicines placed directly into the bladder (intravesical therapy) after the tumour is removed. Advanced bladder cancer is treated with chemotherapy.",
    ],
    sections: [
      {
        title: "Intravesical therapy",
        note: "Given directly into the bladder to lower the chance of the cancer coming back.",
        salts: ["bacillus calmette guerin", "mitomycin"],
      },
      {
        title: "Chemotherapy",
        note: "Combinations used for advanced bladder cancer.",
        salts: ["gemcitabine", "cisplatin"],
      },
    ],
  },
  {
    slug: "neuroendocrine-tumours",
    name: "Neuroendocrine Tumours (NET)",
    short: "NET",
    intro: [
      "Neuroendocrine tumours (NETs) grow from hormone-producing cells, most often in the gut or pancreas. Medicines are used to control symptoms caused by excess hormones and to slow tumour growth.",
    ],
    sections: [
      {
        title: "Somatostatin analogues",
        note: "Injections that control hormone symptoms and slow growth.",
        salts: ["octreotide"],
      },
      {
        title: "Targeted therapy",
        note: "Tablets for advanced pancreatic and some other NETs.",
        salts: ["everolimus", "sunitinib"],
      },
    ],
  },
  {
    slug: "gist",
    name: "Gastrointestinal Stromal Tumour (GIST)",
    short: "GIST",
    title: "GIST Medicines – Price in India",
    intro: [
      "GIST is a rare tumour of the digestive tract. Most GISTs are driven by a KIT or PDGFRA gene change and respond to targeted tablets, which are used after surgery and for advanced disease.",
    ],
    sections: [
      {
        title: "Targeted therapy",
        note: "Imatinib is the standard first medicine; the others are used if it stops working.",
        salts: ["imatinib", "sunitinib", "regorafenib"],
      },
    ],
  },
  {
    slug: "chemotherapy-side-effects",
    name: "Chemotherapy Side Effects (Supportive Care)",
    short: "Supportive care",
    title: "Chemotherapy Side Effect Medicines – Price in India",
    intro: [
      "Chemotherapy can lower blood counts, cause nausea and vomiting, and lead to other side effects. Supportive medicines prevent or treat these effects so that cancer treatment can continue on schedule.",
    ],
    sections: [
      {
        title: "Anaemia (low haemoglobin)",
        note: "Erythropoiesis-stimulating injections that help the body make red blood cells.",
        salts: ["erythropoietin alfa", "darbepoetin alfa", "pegylated erythropoietin"],
      },
      {
        title: "Low white blood cells (neutropenia)",
        note: "Growth-factor injections that lower the risk of infection during chemotherapy.",
        salts: ["filgrastim", "pegfilgrastim"],
      },
      {
        title: "Nausea and vomiting",
        note: "Taken before chemotherapy to prevent nausea and vomiting.",
        salts: ["aprepitant", "palonosetron", "netupitant+palonosetron", "granisetron"],
      },
      {
        title: "Other supportive medicines",
        note: "Tumour lysis (rasburicase), bladder protection (mesna), methotrexate rescue (leucovorin) and bone protection.",
        salts: ["rasburicase", "mesna", "leucovorin", "zoledronic acid", "denosumab"],
      },
    ],
  },
];

export const conditionHref = (slug: string) => `/cancer/${slug}`;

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
