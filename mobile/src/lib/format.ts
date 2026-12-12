import { DELIVERY } from "./config";
import type { CartItem, Product } from "./types";

export const rupees = (n?: number) => `₹${Math.round(n ?? 0).toLocaleString("en-IN")}`;

export const discountPercent = (p: Pick<Product, "price" | "regularPrice">) =>
  p.regularPrice > p.price && p.price > 0 ? Math.floor(((p.regularPrice - p.price) / p.regularPrice) * 100) : 0;

export const productImage = (p: Product) => p.image || p.images?.[0]?.src || "";

/** Generic name without the strength, e.g. "Erlotinib (150mg)" → "Erlotinib". */
export const saltName = (salt?: string) => (salt || "").replace(/\s*\([^)]*\)/g, "").trim();

// Dates are always shown in India time, whatever the phone's time zone is.
const IST = "Asia/Kolkata";

export const formatDate = (iso?: string) =>
  iso ? new Date(iso).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric", timeZone: IST }) : "";

/** "12 Dec, 3:45 pm" */
export const formatDateTime = (iso?: string) =>
  iso
    ? new Date(iso).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit", hour12: true, timeZone: IST })
    : "";

/** YYYY-MM-DD of a date in IST (for "today" checks). */
export const istDay = (iso: string) => new Date(new Date(iso).getTime() + 330 * 60 * 1000).toISOString().slice(0, 10);

/** Same rules as the backend; the server's total is the one that is charged. */
export function cartTotals(items: CartItem[], couponPercent: number, payment: "cod" | "online") {
  const subtotal = items.reduce((s, i) => s + i.product.price * i.quantity, 0);
  const discount = Math.round(subtotal * (couponPercent / 100));
  const deliveryFee =
    payment === "cod" ? DELIVERY.codFee : subtotal - discount >= DELIVERY.freeAboveSubtotal ? 0 : DELIVERY.standardFee;
  return { subtotal, discount, deliveryFee, total: subtotal - discount + deliveryFee };
}
