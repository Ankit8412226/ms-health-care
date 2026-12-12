import type { IconName } from "@/components/ui";

type Style = { icon: IconName; color: string; bg: string };

/** Icon and soft tint for each category slug (from GET /categories). */
const STYLES: Record<string, Style> = {
  "anti-cancer": { icon: "ribbon", color: "#be185d", bg: "#fdf2f8" },
  transplant: { icon: "heart-half", color: "#b91c1c", bg: "#fef2f2" },
  nephrology: { icon: "water", color: "#0369a1", bg: "#f0f9ff" },
  "hiv-aids": { icon: "shield-checkmark", color: "#7c3aed", bg: "#f5f3ff" },
  hepatitis: { icon: "fitness", color: "#b45309", bg: "#fffbeb" },
  "liver-disease": { icon: "nutrition", color: "#a16207", bg: "#fefce8" },
  "heart-disorder": { icon: "heart", color: "#dc2626", bg: "#fef2f2" },
  anticoagulants: { icon: "pulse", color: "#e11d48", bg: "#fff1f2" },
  gynecology: { icon: "female", color: "#db2777", bg: "#fdf2f8" },
  antibiotics: { icon: "medical", color: "#008750", bg: "#e6f5ee" },
  "anti-viral-drugs": { icon: "bug", color: "#4f46e5", bg: "#eef2ff" },
  "anti-fungal": { icon: "leaf", color: "#15803d", bg: "#f0fdf4" },
  allergies: { icon: "flower", color: "#c2410c", bg: "#fff7ed" },
  anaesthetics: { icon: "bandage", color: "#0f766e", bg: "#f0fdfa" },
  arthritis: { icon: "body", color: "#9333ea", bg: "#faf5ff" },
  osteoporosis: { icon: "accessibility", color: "#475569", bg: "#f1f5f9" },
  immunoglobulins: { icon: "flask", color: "#0891b2", bg: "#ecfeff" },
  "iron-deficiency": { icon: "beaker", color: "#9f1239", bg: "#fff1f2" },
  respiratory: { icon: "cloud", color: "#0284c7", bg: "#f0f9ff" },
  vaccinations: { icon: "eyedrop", color: "#2563eb", bg: "#eff6ff" },
};

const FALLBACK: Style = { icon: "medkit", color: "#008750", bg: "#e6f5ee" };

export const categoryStyle = (slug: string): Style => STYLES[slug] ?? FALLBACK;

/** Shown first on the home screen, in this order. */
export const FEATURED_CATEGORIES = ["anti-cancer", "transplant", "nephrology", "hiv-aids", "hepatitis", "heart-disorder", "gynecology", "antibiotics"];

/** Categories hidden from shoppers. */
export const HIDDEN_CATEGORIES = ["uncategorized", "prescription", "others"];
