import { API_URL } from "./config";
import type { Address, Category, Order, Prescription, Product } from "./types";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

type Opts = { method?: string; body?: unknown; token?: string; signal?: AbortSignal };

/** JSON request to the backend. Throws ApiError with a message fit to show the user. */
export async function api<T = any>(path: string, { method = "GET", body, token, signal }: Opts = {}): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${API_URL}${path}`, {
      method,
      signal,
      headers: {
        Accept: "application/json",
        ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch (e) {
    if ((e as Error)?.name === "AbortError") throw e;
    throw new ApiError("Could not reach the server. Check your internet connection and try again.", 0);
  }
  const json = await res.json().catch(() => null);
  if (!res.ok || json?.success === false) {
    const fieldErrors = Array.isArray(json?.errors) ? json.errors.map((e: { message: string }) => e.message).join(", ") : "";
    const msg =
      fieldErrors ||
      json?.message ||
      (res.status === 401 ? "Your session has expired. Please sign in again." : `Something went wrong (error ${res.status}).`);
    throw new ApiError(msg, res.status);
  }
  return json as T;
}

// ── Mappers ────────────────────────────────────────────────────────────────

export const mapAddress = (a: any): Address => ({
  id: a._id || a.id,
  name: a.name || "",
  phone: a.phone || "",
  flat: a.flat || "",
  area: a.area || "",
  city: a.city || "",
  pincode: a.pincode || "",
  isDefault: !!a.isDefault,
});

export const mapOrder = (o: any): Order => ({
  id: o.orderId || o._id,
  items: (o.items || []).map((i: any) => ({
    // Prefer the price/name saved on the order over today's catalogue values.
    product:
      typeof i.product === "object" && i.product
        ? { ...i.product, name: i.name || i.product.name, price: i.price ?? i.product.price, regularPrice: i.regularPrice ?? i.product.regularPrice }
        : { _id: String(i.product), name: i.name || "Medicine", price: i.price || 0, regularPrice: i.regularPrice || 0 },
    quantity: i.quantity,
  })),
  subtotal: o.subtotal,
  discount: o.discount,
  deliveryFee: o.deliveryFee,
  total: o.total,
  address: o.address,
  paymentMethod: o.paymentMethod,
  paymentStatus: o.paymentStatus,
  status: o.status,
  createdAt: o.createdAt,
  prescriptionUrl: o.prescriptionUrl,
  prescriptionStatus: o.prescriptionStatus,
  cancellationReason: o.cancellationReason,
  cancelledBy: o.cancelledBy,
  awbCode: o.awbCode,
  courierName: o.courierName,
  trackingUrl: o.trackingUrl,
});

export const mapPrescription = (r: any): Prescription => ({
  id: r._id || r.id,
  name: r.name,
  url: r.url,
  status: r.status,
  createdAt: r.createdAt,
});

// ── Catalogue ──────────────────────────────────────────────────────────────

export type ProductPage = { data: Product[]; page: number; pages: number; total: number };

export async function getProducts(params: Record<string, string | number | undefined>, signal?: AbortSignal): Promise<ProductPage> {
  const q = Object.entries(params)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join("&");
  const json = await api<any>(`/products?${q}`, { signal });
  return {
    data: json.data || [],
    page: json.pagination?.page ?? json.page ?? 1,
    pages: json.pagination?.pages ?? json.pages ?? 1,
    total: json.pagination?.total ?? json.total ?? 0,
  };
}

export async function getProduct(idOrSlug: string): Promise<Product> {
  const json = await api<any>(`/products/${encodeURIComponent(idOrSlug)}`);
  return json.data;
}

export async function getCategories(): Promise<Category[]> {
  const json = await api<any>("/categories");
  return json.data || [];
}
