/** App-wide settings. The backend is the same one the website uses. */
export const API_URL = process.env.EXPO_PUBLIC_API_URL || "https://ms-health-care-m27k.vercel.app/api";
export const SITE_URL = "https://www.oncolifeindia.com";
/** OAuth "Web application" client ID from Google Cloud. Empty hides the Google button. */
export const GOOGLE_WEB_CLIENT_ID = process.env.EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID || "";

export const SUPPORT_PHONE = "+919540294099";
export const SUPPORT_WHATSAPP = "919540294099";

/** Delivery rules — must match DELIVERY in backend/src/controllers/orderController.js. */
export const DELIVERY = { codFee: 99, standardFee: 49, freeAboveSubtotal: 1100 };

/** Coupons — must match COUPONS in the backend. The server decides the final discount. */
export const COUPONS: Record<string, { code: string; percent: number }> = {
  HEALTH2: { code: "HEALTH2", percent: 2 },
  HEALTH5: { code: "HEALTH2", percent: 2 },
  MSCARE2: { code: "MSCARE2", percent: 2 },
  MSCARE20: { code: "MSCARE2", percent: 2 },
  MSCARE5: { code: "MSCARE2", percent: 2 },
  REFILL2: { code: "REFILL2", percent: 2 },
  REFILL25: { code: "REFILL2", percent: 2 },
  REFILL5: { code: "REFILL2", percent: 2 },
};

/** Brand colours, taken from the logo (green #008750). */
export const C = {
  primary: "#008750",
  primaryDark: "#006b40",
  primarySoft: "#e6f5ee",
  text: "#0f172a",
  textMuted: "#64748b",
  textFaint: "#94a3b8",
  border: "#e2e8f0",
  bg: "#f6f8f7",
  card: "#ffffff",
  danger: "#dc2626",
  dangerSoft: "#fef2f2",
  amber: "#b45309",
  amberSoft: "#fffbeb",
  blue: "#2563eb",
};

export const LINKS = {
  privacy: `${SITE_URL}/privacy`,
  terms: `${SITE_URL}/terms`,
  refunds: `${SITE_URL}/refund-returns`,
  about: `${SITE_URL}/about`,
  faq: `${SITE_URL}/faq`,
};
