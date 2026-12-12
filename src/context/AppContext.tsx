"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { usePathname, useRouter } from "next/navigation";
import { Product, Category, Blog } from "@/types";
import { mapApiProduct } from "@/lib/products";

// ── API Base URL ────────────────────────────────────────────────────────
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

function generateOrderId(): string {
  return `OD-${Math.floor(100000 + Math.random() * 900000)}`;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface UserAddress {
  id: string;
  name: string;
  phone: string;
  flat: string;
  area: string;
  city: string;
  pincode: string;
  isDefault: boolean;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  address: UserAddress;
  paymentMethod: string;
  date: string;
  status: "Placed" | "Processing" | "Out for Delivery" | "Delivered" | "Cancelled";
  cancellationReason?: string;
  cancelledBy?: "customer" | "admin";
  cancelledAt?: string;
  prescriptionUrl?: string;
  prescriptionStatus?: "Pending Review" | "Approved" | "Rejected";
  paymentStatus?: "Pending" | "Paid" | "Failed";
  paymentDetails?: {
    transactionId?: string;
    razorpayOrderId?: string;
    razorpayPaymentId?: string;
    paidAt?: string;
  };
  user?: {
    name: string;
    email: string;
    phone: string;
  };
  // ── Shiprocket fields ──
  awbCode?: string;
  courierName?: string;
  trackingUrl?: string;
  shiprocketOrderId?: string;
  shiprocketShipmentId?: string;
}

export interface Prescription {
  id: string;
  name: string;
  url: string;
  date: string;
  status: "Processing (OCR)" | "Verified" | "Rejected";
  extractedMedicines?: string[];
  user?: {
    name: string;
    email: string;
    phone: string;
  };
}

export type PageName =
  | "home"
  | "shop"
  | "details"
  | "cart"
  | "checkout"
  | "success"
  | "dashboard"
  | "auth"
  | "upload"
  | "about"
  | "contact"
  | "faq"
  | "privacy"
  | "terms"
  | "refund-returns"
  | "refund_returns"
  | "blog"
  | "calculator";

export type AuthMode = "login" | "signup" | "forgot" | "otp";

interface AppContextType {
  activePage: PageName;
  setActivePage: (page: PageName, query?: string) => void;
  selectedProductId: string;
  setSelectedProductId: (id: string) => void;
  cart: CartItem[];
  addToCart: (product: Product, qty?: number, showCrossSell?: boolean) => void;
  removeFromCart: (productId: string) => void;
  updateCartQty: (productId: string, quantity: number) => void;
  clearCart: () => void;
  wishlist: string[];
  toggleWishlist: (productId: string) => void;
  user: { name: string; email: string; phone: string; token?: string; role?: string } | null;
  login: (email: string, password: string) => Promise<boolean>;
  /** Sign in with a Google ID token. Returns an error message, or null on success. */
  loginWithGoogle: (idToken: string) => Promise<string | null>;
  adminLogin: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  signup: (name: string, email: string, phone: string, password: string) => Promise<boolean>;
  authMode: AuthMode;
  setAuthMode: (mode: AuthMode) => void;
  otpEmail: string;
  setOtpEmail: (email: string) => void;
  addresses: UserAddress[];
  addAddress: (addr: Omit<UserAddress, "id">) => void;
  deleteAddress: (id: string) => void;
  orders: Order[];
  placeOrder: (
    addressId: string,
    paymentMethod: string,
    prescriptionUrl?: string,
    // `paymentStatus` is gone: the server derives it from the Razorpay
    // signature rather than accepting a client-declared value.
    paymentDetails?: {
      transactionId?: string;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
    }
  ) => Promise<{ success: boolean; message?: string }>;
  trackOrder: (orderId: string) => Promise<{
    status: string;
    awbCode?: string;
    courierName?: string;
    trackingUrl?: string;
    trackingData?: unknown;
  } | null>;
  prescriptions: Prescription[];
  // Returns a result rather than void so callers can tell success from
  // failure. It previously returned void and swallowed every error, which is
  // why a failed upload still showed a success screen.
  uploadPrescription: (name: string, url: string) => Promise<{ success: boolean; message?: string }>;
  refreshPrescriptions: () => Promise<void>;
  searchProducts: (query: string, limit?: number) => Promise<Product[]>;
  attachPrescriptionToOrder: (orderId: string, prescriptionUrl: string) => Promise<boolean>;
  couponCode: string;
  discountPercentage: number;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;
  addedProduct: Product | null;
  setAddedProduct: (product: Product | null) => void;
  products: Product[];
  loading: boolean;
  updateOrderStatus: (orderId: string, status?: Order["status"], prescriptionStatus?: Order["prescriptionStatus"], cancellationReason?: string) => Promise<string | null>;
  cancelOrder: (orderId: string, reason: string) => Promise<string | null>;
  updatePrescriptionStatus: (rxId: string, status: Prescription["status"], extractedMedicines?: string[]) => void;
  updateProductPrice: (productId: string, price: number, regularPrice: number) => Promise<{ success: boolean; message?: string }>;
  deleteProduct: (productId: string) => Promise<{ success: boolean; message?: string }>;
  addProduct: (product: Product) => Promise<{ success: boolean; message?: string }>;
  updateProduct: (product: Product) => Promise<{ success: boolean; message?: string }>;
  categories: { id: string; name: string; icon: string }[];
  addCategory: (name: string) => void;
  subscribeNewsletter: (email: string) => Promise<{ success: boolean; message: string }>;
  getProductById: (id: string) => Promise<Product | null>;
  blogs: Blog[];
  blogsLoading: boolean;
  fetchBlogs: () => Promise<void>;
  createBlog: (data: Partial<Blog>) => Promise<{ success: boolean; blog?: Blog; message?: string }>;
  updateBlog: (id: string, data: Partial<Blog>) => Promise<{ success: boolean; blog?: Blog; message?: string }>;
  deleteBlog: (id: string) => Promise<{ success: boolean; message?: string }>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

// ── Helper: Map MongoDB doc → frontend Blog ─────────────────────────────
function mapApiBlog(b: Record<string, any>): Blog {
  return {
    id: b._id || b.id || "",
    title: b.title || "",
    slug: b.slug || "",
    category: b.category || "General",
    author: b.author || "Dr. Admin",
    readTime: b.readTime || "5 min read",
    image: b.image || "",
    desc: b.desc || "",
    content: b.content || "",
    tags: Array.isArray(b.tags) ? b.tags : [],
    createdAt: b.createdAt ? new Date(b.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "",
    updatedAt: b.updatedAt || "",
    isPublished: b.isPublished ?? true,
  };
}

// ── Icon mapping for categories ─────────────────────────────────────────
const CATEGORY_ICON_MAP: Record<string, string> = {
  transplant: "HeartPulse",
  diabetes: "Activity",
  heart: "HeartPulse",
  vitamins: "Sparkles",
  devices: "ShieldAlert",
  baby: "Baby",
  skin: "Sun",
  ayurvedic: "Leaf",
  prescription: "Pill",
  uncategorized: "LayoutGrid",
  "anti-cancer": "ShieldCheck",
  "kidney-care": "Activity",
  "liver-care": "Activity",
  "eye-care": "Sun",
  vaccine: "ShieldAlert",
  
  // New visual category mappings:
  gynecology: "Baby",
  "hiv-aids": "ShieldAlert",
  others: "Folder",
  arthritis: "Bone",
  hepatitis: "Droplet",
  allergies: "Wind",
  anticoagulants: "Droplet",
  "liver-disease": "Activity",
  antibiotics: "Pill",
  vaccinations: "Syringe",
  nephrology: "Activity",
  "heart-disorder": "Heart",
  immunoglobulins: "ShieldCheck",
  "anti-viral-drugs": "Pill",
  osteoporosis: "Bone",
  respiratory: "Wind",
  "iron-deficiency": "Droplet",
  "anti-fungal": "Sparkles",
  anaesthetics: "Moon",
};

function mapApiCategories(raw: Record<string, unknown>[]): Category[] {
  const allCat = { id: "all", name: "All Products", icon: "LayoutGrid" };
  const mapped = raw.map((c) => ({
    id: (c.slug as string) || (c._id as string),
    name: c.name as string,
    icon: CATEGORY_ICON_MAP[(c.slug as string) || ""] || (c.icon as string) || "LayoutGrid",
  }));
  return [allCat, ...mapped];
}

// `initialCategories` comes from the server layout so category links are in the
// first HTML response (crawlable) instead of appearing only after a client fetch.
export function AppProvider({
  children,
  initialCategories,
}: {
  children: React.ReactNode;
  initialCategories?: Record<string, unknown>[];
}) {
  const pathname = usePathname();
  const router = useRouter();

  const getActivePageFromPath = (path: string): PageName => {
    const cleanPath = path.replace(/^\//, "");
    if (!cleanPath) return "home";
    if (cleanPath.startsWith("product/")) return "details";
    if (cleanPath.startsWith("category/")) return "shop";
    if (cleanPath === "salt" || cleanPath.startsWith("salt/")) return "shop";
    if (cleanPath === "manufacturer" || cleanPath.startsWith("manufacturer/")) return "shop";
    if (cleanPath === "cancer" || cleanPath.startsWith("cancer/")) return "shop";
    if (cleanPath.startsWith("blog/")) return "blog";
    const validPages: PageName[] = [
      "home", "shop", "details", "cart", "checkout", "success",
      "dashboard", "auth", "upload",
      "about", "contact", "faq", "privacy", "terms", "refund-returns", "refund_returns", "blog", "calculator"
    ];
    if (validPages.includes(cleanPath as PageName)) {
      return cleanPath as PageName;
    }
    return "home";
  };

  const activePage = getActivePageFromPath(pathname);

  // ── State ─────────────────────────────────────────────────────────────
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>(() =>
    initialCategories?.length ? mapApiCategories(initialCategories) : []
  );
  const [loading, setLoading] = useState(true);
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [user, setUser] = useState<{ name: string; email: string; phone: string; token?: string; role?: string } | null>(null);
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [otpEmail, setOtpEmail] = useState<string>("");
  const [couponCode, setCouponCode] = useState<string>("");
  const [discountPercentage, setDiscountPercentage] = useState<number>(0);
  const [addedProduct, setAddedProduct] = useState<Product | null>(null);
  const [addresses, setAddresses] = useState<UserAddress[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const [blogs, setBlogs] = useState<Blog[]>([]);
  const [blogsLoading, setBlogsLoading] = useState<boolean>(true);

  // ── Load user from localStorage on mount ──────────────────────────────
  useEffect(() => {
    try {
      const saved = localStorage.getItem("mscare_user");
      if (saved) {
        setUser(JSON.parse(saved));
      }
    } catch {
      // ignore
    }
  }, []);

  // ── Prepend Home page to browser history stack if entered directly on a subpage ──
  useEffect(() => {
    if (typeof window !== "undefined") {
      const isEntry = !sessionStorage.getItem("mscare_history_prepended");
      if (isEntry) {
        sessionStorage.setItem("mscare_history_prepended", "true");
        if (window.location.pathname !== "/") {
          const currentPath = window.location.pathname + window.location.search;
          window.history.replaceState(null, "", "/");
          window.history.pushState(null, "", currentPath);
        }
      }
    }
  }, []);

  // ── Fetch products & categories from API on mount ─────────────────────
  //
  // This used to load 24 products, then 800ms later re-fetch the ENTIRE
  // catalogue with no limit — 1,292 products, 3.68 MB of JSON, on every single
  // page load, on every page of the site. It was the dominant cost of a visit
  // and the main reason the site felt slow on Vercel.
  //
  // Nothing actually needed the full list: the shop page paginates against the
  // API itself, and the only other consumers were the header/hero search boxes
  // (now server-side, see searchProducts) and the home page's featured strip.
  // So we fetch one page of on-sale products and stop.
  const fetchProducts = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/products?limit=24&sort=popular`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setProducts(json.data.map(mapApiProduct));
        }
      }
    } catch (err) {
      console.warn("API unreachable:", err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Search the catalogue server-side.
   *
   * The header and hero search boxes used to filter the in-memory product
   * array, which only worked because the whole catalogue had been downloaded
   * up front. Querying the API instead means search covers all 1,292 products
   * while the browser holds 24.
   */
  const searchProducts = useCallback(async (query: string, limit = 8): Promise<Product[]> => {
    const q = query.trim();
    if (q.length < 2) return [];
    try {
      const res = await fetch(
        `${API_URL}/products?search=${encodeURIComponent(q)}&limit=${limit}`
      );
      if (!res.ok) return [];
      const json = await res.json();
      if (!json.success || !Array.isArray(json.data)) return [];
      return json.data.map(mapApiProduct);
    } catch {
      return [];
    }
  }, []);

  const fetchCategories = useCallback(async () => {
    try {
      const res = await fetch(`${API_URL}/categories`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          setCategories(mapApiCategories(json.data));
        }
      }
    } catch (err) {
      console.warn("Categories API unreachable, using fallback:", err);
    }
  }, []);

  const fetchBlogs = useCallback(async () => {
    setBlogsLoading(true);
    try {
      const res = await fetch(`${API_URL}/blogs?limit=50`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          setBlogs(json.data.map(mapApiBlog));
        }
      }
    } catch (err) {
      console.warn("Blogs API unreachable:", err);
    } finally {
      setBlogsLoading(false);
    }
  }, []);

  const createBlog = useCallback(
    async (data: Partial<Blog>): Promise<{ success: boolean; blog?: Blog; message?: string }> => {
      if (!user || !user.token) {
        return { success: false, message: "Not authenticated" };
      }
      try {
        const res = await fetch(`${API_URL}/blogs`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (res.ok && json.success) {
          const newBlog = mapApiBlog(json.data);
          setBlogs((prev) => [newBlog, ...prev]);
          return { success: true, blog: newBlog };
        }
        return { success: false, message: json.message || "Failed to create blog post" };
      } catch (err: any) {
        return { success: false, message: err.message || "Network error" };
      }
    },
    [user]
  );

  const updateBlog = useCallback(
    async (id: string, data: Partial<Blog>): Promise<{ success: boolean; blog?: Blog; message?: string }> => {
      if (!user || !user.token) {
        return { success: false, message: "Not authenticated" };
      }
      try {
        const res = await fetch(`${API_URL}/blogs/${id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify(data),
        });
        const json = await res.json();
        if (res.ok && json.success) {
          const updated = mapApiBlog(json.data);
          setBlogs((prev) => prev.map((b) => (b.id === id ? updated : b)));
          return { success: true, blog: updated };
        }
        return { success: false, message: json.message || "Failed to update blog post" };
      } catch (err: any) {
        return { success: false, message: err.message || "Network error" };
      }
    },
    [user]
  );

  const deleteBlog = useCallback(
    async (id: string): Promise<{ success: boolean; message?: string }> => {
      if (!user || !user.token) {
        return { success: false, message: "Not authenticated" };
      }
      try {
        const res = await fetch(`${API_URL}/blogs/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });
        const json = await res.json();
        if (res.ok && json.success) {
          setBlogs((prev) => prev.filter((b) => b.id !== id));
          return { success: true };
        }
        return { success: false, message: json.message || "Failed to delete blog post" };
      } catch (err: any) {
        return { success: false, message: err.message || "Network error" };
      }
    },
    [user]
  );

  useEffect(() => {
    fetchProducts();
    fetchCategories();
    fetchBlogs();
  }, [fetchProducts, fetchCategories, fetchBlogs]);

  // Load orders, prescriptions and addresses when user changes
  useEffect(() => {
    if (!user) {
      setOrders([]);
      setPrescriptions([]);
      setAddresses([]);
      return;
    }

    const loadUserData = async () => {
      // Load user addresses
      try {
        const resAddresses = await fetch(`${API_URL}/addresses`, {
          headers: { Authorization: `Bearer ${user.token}` },
        });
        const jsonAddresses = await resAddresses.json();
        if (jsonAddresses.success && jsonAddresses.data) {
          const mappedAddresses = jsonAddresses.data.map((a: any) => ({
            id: a._id || a.id,
            name: a.name,
            phone: a.phone,
            flat: a.flat,
            area: a.area,
            city: a.city,
            pincode: a.pincode,
            isDefault: a.isDefault,
          }));
          setAddresses(mappedAddresses);
        }
      } catch (err) {
        console.warn("Could not load user addresses:", err);
      }

      // If admin, load all orders & prescriptions
      if (user.role === "admin") {
        try {
          // Explicit limit: list endpoints are paginated now (default 20), and the
          // admin panel expects the full working set in one go.
          const resOrders = await fetch(`${API_URL}/orders?limit=100`, {
            headers: { Authorization: `Bearer ${user.token}` },
          });
          const jsonOrders = await resOrders.json();
          if (jsonOrders.success && jsonOrders.data) {
            const mappedOrders = jsonOrders.data.map((o: any) => ({
              id: o.orderId || o._id || o.id,
              items: o.items.map((item: any) => ({
                product: {
                  id: item.product?._id || item.product?.id || "",
                  name: item.name || item.product?.name || "Unknown Product",
                  price: item.price ?? item.product?.price ?? 0,
                  regularPrice: item.regularPrice ?? item.product?.regularPrice ?? 0,
                  image: item.product?.image || "",
                  brand: item.product?.brand || "",
                  prescriptionRequired: item.product?.prescriptionRequired || false,
                },
                quantity: item.quantity,
              })),
              subtotal: o.subtotal,
              discount: o.discount,
              deliveryFee: o.deliveryFee,
              total: o.total,
              address: o.address,
              paymentMethod: o.paymentMethod,
              date: new Date(o.createdAt).toISOString().split("T")[0],
              status: o.status,
              cancellationReason: o.cancellationReason,
              cancelledBy: o.cancelledBy,
              cancelledAt: o.cancelledAt,
              prescriptionUrl: o.prescriptionUrl,
              prescriptionStatus: o.prescriptionStatus,
              paymentStatus: o.paymentStatus,
              paymentDetails: o.paymentDetails,
              awbCode: o.awbCode,
              courierName: o.courierName,
              trackingUrl: o.trackingUrl,
              shiprocketOrderId: o.shiprocketOrderId,
              shiprocketShipmentId: o.shiprocketShipmentId,
              user: o.user ? {
                name: o.user.name || "",
                email: o.user.email || "",
                phone: o.user.phone || "",
              } : undefined,
            }));
            setOrders(mappedOrders);
          }

          const resRx = await fetch(`${API_URL}/prescriptions?limit=100`, {
            headers: { Authorization: `Bearer ${user.token}` },
          });
          const jsonRx = await resRx.json();
          if (jsonRx.success && jsonRx.data) {
            const mappedRx = jsonRx.data.map((p: any) => ({
              id: p._id || p.id,
              name: p.name || "Prescription Document",
              url: p.url,
              date: new Date(p.createdAt).toISOString().split("T")[0],
              status: p.status,
              extractedMedicines: p.extractedMedicines || [],
              user: p.user ? {
                name: p.user.name || "",
                email: p.user.email || "",
                phone: p.user.phone || "",
              } : undefined,
            }));
            setPrescriptions(mappedRx);
          }
        } catch (err) {
          console.warn("Could not load admin collections:", err);
        }
      } else {
        // Normal user: load my orders & my prescriptions
        try {
          const resOrders = await fetch(`${API_URL}/orders/myorders?limit=50`, {
            headers: { Authorization: `Bearer ${user.token}` },
          });
          const jsonOrders = await resOrders.json();
          if (jsonOrders.success && jsonOrders.data) {
            const mappedOrders = jsonOrders.data.map((o: any) => ({
              id: o.orderId || o._id || o.id,
              items: o.items.map((item: any) => ({
                product: {
                  id: item.product?._id || item.product?.id || "",
                  name: item.name || item.product?.name || "Unknown Product",
                  price: item.price ?? item.product?.price ?? 0,
                  regularPrice: item.regularPrice ?? item.product?.regularPrice ?? 0,
                  image: item.product?.image || "",
                  brand: item.product?.brand || "",
                  prescriptionRequired: item.product?.prescriptionRequired || false,
                },
                quantity: item.quantity,
              })),
              subtotal: o.subtotal,
              discount: o.discount,
              deliveryFee: o.deliveryFee,
              total: o.total,
              address: o.address,
              paymentMethod: o.paymentMethod,
              date: new Date(o.createdAt).toISOString().split("T")[0],
              status: o.status,
              cancellationReason: o.cancellationReason,
              cancelledBy: o.cancelledBy,
              cancelledAt: o.cancelledAt,
              prescriptionUrl: o.prescriptionUrl,
              prescriptionStatus: o.prescriptionStatus,
              paymentStatus: o.paymentStatus,
              paymentDetails: o.paymentDetails,
              awbCode: o.awbCode,
              courierName: o.courierName,
              trackingUrl: o.trackingUrl,
              shiprocketOrderId: o.shiprocketOrderId,
              shiprocketShipmentId: o.shiprocketShipmentId,
            }));
            setOrders(mappedOrders);
          }

          const resRx = await fetch(`${API_URL}/prescriptions/myprescriptions?limit=50`, {
            headers: { Authorization: `Bearer ${user.token}` },
          });
          const jsonRx = await resRx.json();
          if (jsonRx.success && jsonRx.data) {
            const mappedRx = jsonRx.data.map((p: any) => ({
              id: p._id || p.id,
              name: p.name || "Prescription Document",
              url: p.url,
              date: new Date(p.createdAt).toISOString().split("T")[0],
              status: p.status,
              extractedMedicines: p.extractedMedicines || [],
              user: p.user ? {
                name: p.user.name || "",
                email: p.user.email || "",
                phone: p.user.phone || "",
              } : undefined,
            }));
            setPrescriptions(mappedRx);
          }
        } catch (err) {
          console.warn("Could not load user collections:", err);
        }
      }
    };

    loadUserData();
  }, [user]);

  const setActivePage = (page: PageName, query?: string) => {
    const basePath = page === "home" ? "/" : `/${page}`;
    const targetPath = query ? `${basePath}?${query}` : basePath;
    router.push(targetPath);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };



  // ── Cart ──────────────────────────────────────────────────────────────
  const addToCart = (product: Product, qty: number = 1, showCrossSell: boolean = true) => {
    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [...prev, { product, quantity: qty }];
    });
    if (showCrossSell) {
      setAddedProduct(product);
    }
  };

  const removeFromCart = (productId: string) => {
    setCart((prev) => prev.filter((item) => item.product.id !== productId));
  };

  const updateCartQty = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => setCart([]);

  // ── Wishlist ──────────────────────────────────────────────────────────
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) =>
      prev.includes(productId)
        ? prev.filter((id) => id !== productId)
        : [...prev, productId]
    );
  };

  // ── Auth (Real API) ───────────────────────────────────────────────────
  // After login/signup: go back to the page that sent the user to sign in
  // (e.g. checkout), otherwise open the dashboard.
  const goAfterAuth = () => {
    let next: PageName = "dashboard";
    try {
      const saved = sessionStorage.getItem("mscare_after_auth");
      sessionStorage.removeItem("mscare_after_auth");
      if (saved === "checkout" || saved === "upload" || saved === "cart") next = saved;
    } catch {}
    setActivePage(next);
  };

  const login = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        const userData = {
          name: json.data.name,
          email: json.data.email,
          phone: json.data.phone || "",
          token: json.data.token,
          role: json.data.role,
        };
        setUser(userData);
        localStorage.setItem("mscare_user", JSON.stringify(userData));
        goAfterAuth();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const loginWithGoogle = async (idToken: string): Promise<string | null> => {
    try {
      const res = await fetch(`${API_URL}/auth/google`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        const userData = {
          name: json.data.name,
          email: json.data.email,
          phone: json.data.phone || "",
          token: json.data.token,
          role: json.data.role,
        };
        setUser(userData);
        localStorage.setItem("mscare_user", JSON.stringify(userData));
        goAfterAuth();
        return null;
      }
      return json.message || "Google sign-in failed. Please try again.";
    } catch {
      return "Could not reach the server. Please check your internet and try again.";
    }
  };

  const adminLogin = async (email: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch(`${API_URL}/auth/admin/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        const userData = {
          name: json.data.name,
          email: json.data.email,
          phone: json.data.phone || "",
          token: json.data.token,
          role: json.data.role,
        };
        setUser(userData);
        localStorage.setItem("mscare_user", JSON.stringify(userData));
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  const logout = () => {
    setUser(null);
    setAddresses([]);
    setOrders([]);
    setPrescriptions([]);
    localStorage.removeItem("mscare_user");
    setActivePage("home");
  };

  const signup = async (name: string, email: string, phone: string, password: string): Promise<boolean> => {
    try {
      const res = await fetch(`${API_URL}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, phone }),
      });
      const json = await res.json();
      if (json.success && json.data) {
        const userData = {
          name: json.data.name,
          email: json.data.email,
          phone: phone,
          token: json.data.token,
          role: json.data.role,
        };
        setUser(userData);
        localStorage.setItem("mscare_user", JSON.stringify(userData));
        goAfterAuth();
        return true;
      }
      return false;
    } catch {
      return false;
    }
  };

  // ── Addresses (Integrated with Backend DB) ────────────────────────────
  const addAddress = async (addr: Omit<UserAddress, "id">) => {
    if (user && user.token) {
      try {
        const res = await fetch(`${API_URL}/addresses`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify(addr),
        });
        const json = await res.json();
        if (json.success && json.data) {
          const dbAddr: UserAddress = {
            id: json.data._id || json.data.id,
            name: json.data.name,
            phone: json.data.phone,
            flat: json.data.flat,
            area: json.data.area,
            city: json.data.city,
            pincode: json.data.pincode,
            isDefault: json.data.isDefault,
          };
          
          if (dbAddr.isDefault) {
            setAddresses((prev) =>
              prev.map((a) => ({ ...a, isDefault: false })).concat(dbAddr)
            );
          } else {
            setAddresses((prev) => [...prev, dbAddr]);
          }
          return;
        }
      } catch (err) {
        console.error("Failed to add address in backend:", err);
      }
    }

    // fallback client-side placement
    const newAddr: UserAddress = {
      ...addr,
      id: `a_${Date.now()}`,
    };
    if (newAddr.isDefault) {
      setAddresses((prev) =>
        prev.map((a) => ({ ...a, isDefault: false })).concat(newAddr)
      );
    } else {
      setAddresses((prev) => [...prev, newAddr]);
    }
  };

  const deleteAddress = async (id: string) => {
    if (user && user.token && !id.startsWith("a_")) {
      try {
        const res = await fetch(`${API_URL}/addresses/${id}`, {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${user.token}`,
          },
        });
        const json = await res.json();
        if (!json.success) {
          console.warn("Backend address deletion returned success=false:", json.message);
        }
      } catch (err) {
        console.error("Failed to delete address in backend:", err);
      }
    }
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  // ── Orders ────────────────────────────────────────────────────────────
  /**
   * Place an order.
   *
   * An order exists only if the API says so. The previous version had a
   * "fallback client-side placement" branch: whenever the request failed —
   * network error, validation error, expired session — it pushed a fake order
   * into local state, cleared the cart and navigated to the success page. The
   * customer saw an order confirmation and an order number for something that
   * was never recorded. That branch is gone; failures are returned to the
   * caller and the cart is left untouched so the customer can retry.
   *
   * Note `discountPercentage` is no longer sent: the server resolves the
   * coupon code itself, because a client-supplied percentage could be set to
   * 100 to check out for free.
   */
  const placeOrder = async (
    addressId: string,
    paymentMethod: string,
    prescriptionUrl?: string,
    paymentDetails?: {
      transactionId?: string;
      razorpayOrderId?: string;
      razorpayPaymentId?: string;
      razorpaySignature?: string;
    }
  ): Promise<{ success: boolean; message?: string }> => {
    if (!user?.token) {
      return { success: false, message: "Please sign in to place an order." };
    }
    if (cart.length === 0) {
      return { success: false, message: "Your cart is empty." };
    }

    try {
      const res = await fetch(`${API_URL}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({
          addressId,
          items: cart.map((item) => ({
            productId: item.product.id,
            quantity: item.quantity,
          })),
          paymentMethod: paymentMethod === "cod" ? "COD" : "Online",
          prescriptionUrl,
          couponCode,
          // Carries the Razorpay signature so the server can verify the
          // payment itself rather than trusting a client-declared status.
          paymentDetails,
        }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success || !json?.data) {
        const fieldError = Array.isArray(json?.errors)
          ? json.errors.map((e: { message: string }) => e.message).join(", ")
          : null;
        return {
          success: false,
          message:
            fieldError ||
            json?.message ||
            `Could not place your order (error ${res.status}). Your cart has not been changed.`,
        };
      }

      const dbOrder: Order = {
        id: json.data.orderId || json.data._id || json.data.id,
        items: [...cart], // keep the locally resolved products for display
        subtotal: json.data.subtotal,
        discount: json.data.discount,
        deliveryFee: json.data.deliveryFee,
        total: json.data.total,
        address: json.data.address,
        paymentMethod: json.data.paymentMethod,
        date: new Date(json.data.createdAt).toISOString().split("T")[0],
        status: json.data.status,
        prescriptionUrl: json.data.prescriptionUrl,
        prescriptionStatus: json.data.prescriptionStatus,
        paymentStatus: json.data.paymentStatus,
        paymentDetails: json.data.paymentDetails,
        user: { name: user.name, email: user.email, phone: user.phone },
      };

      setOrders((prev) => [dbOrder, ...prev]);
      clearCart();
      removeCoupon();
      setActivePage("success");
      return { success: true };
    } catch (err) {
      console.error("Place order failed:", err);
      return {
        success: false,
        message: "Could not reach the server. Your cart has not been changed — please try again.",
      };
    }
  };

  // ── Prescriptions (Integrated with Backend) ───────────────────────────
  /** Re-read the signed-in user's prescriptions from the API. */
  const refreshPrescriptions = useCallback(async () => {
    if (!user?.token) return;
    try {
      // The user-scoped route. This used to poll GET /api/prescriptions, which
      // is admin-only — so for an ordinary customer it answered 403 every time
      // and the status on screen never updated.
      const res = await fetch(`${API_URL}/prescriptions/myprescriptions`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      if (!res.ok) return;
      const json = await res.json();
      if (!json.success || !Array.isArray(json.data)) return;

      setPrescriptions(
        json.data.map((item: Record<string, any>) => ({
          id: item._id || item.id,
          name: item.name,
          url: item.url,
          date: new Date(item.createdAt).toISOString().split("T")[0],
          status: item.status,
          extractedMedicines: item.extractedMedicines || [],
        }))
      );
    } catch (err) {
      console.warn("Refresh prescriptions failed:", err);
    }
  }, [user]);

  /**
   * Persist an already-uploaded prescription.
   *
   * `url` must be a hosted https URL — the file is sent straight to Cloudinary
   * by lib/uploadImage before this is called.
   *
   * This function used to swallow every failure and insert a fabricated local
   * record instead, then flip it to "Verified" after four seconds with two
   * hardcoded medicine names. The customer saw "Prescription Uploaded" and a
   * verified status while nothing had been saved and no pharmacist had seen
   * anything. On a pharmacy that is the worst possible failure mode, so there
   * is no longer any fallback: it either saves or it reports why not.
   */
  const uploadPrescription = async (
    name: string,
    url: string
  ): Promise<{ success: boolean; message?: string }> => {
    if (!user?.token) {
      return { success: false, message: "Please sign in to upload a prescription." };
    }

    try {
      const res = await fetch(`${API_URL}/prescriptions`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ name, url }),
      });

      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success || !json?.data) {
        const fieldError = Array.isArray(json?.errors)
          ? json.errors.map((e: { message: string }) => e.message).join(", ")
          : null;
        return {
          success: false,
          message:
            fieldError ||
            json?.message ||
            `Could not save your prescription (error ${res.status}). Please try again.`,
        };
      }

      setPrescriptions((prev) => [
        {
          id: json.data._id || json.data.id,
          name: json.data.name,
          url: json.data.url,
          date: new Date(json.data.createdAt).toISOString().split("T")[0],
          status: json.data.status,
          extractedMedicines: json.data.extractedMedicines || [],
        },
        ...prev,
      ]);

      return { success: true };
    } catch (err) {
      console.error("Upload prescription failed:", err);
      return {
        success: false,
        message: "Could not reach the server. Check your connection and try again.",
      };
    }
  };

  // ── Order Tracking via Shiprocket ──────────────────────────────────────
  const trackOrder = async (orderId: string) => {
    if (!user?.token) return null;
    try {
      const res = await fetch(`${API_URL}/shiprocket/track/${orderId}`, {
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const json = await res.json();
      if (json.success && json.data) {
        // Sync the order in local state with latest tracking data
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? {
                  ...o,
                  status: json.data.status || o.status,
                  awbCode: json.data.awbCode || o.awbCode,
                  courierName: json.data.courierName || o.courierName,
                  trackingUrl: json.data.trackingUrl || o.trackingUrl,
                }
              : o
          )
        );
        return json.data;
      }
      return null;
    } catch (err) {
      console.warn("Shiprocket track order failed:", err);
      return null;
    }
  };

  // ── Admin Ops (Integrated with Backend) ───────────────────────────────
  // Returns an error message, or null when the change was saved.
  const updateOrderStatus = async (
    orderId: string,
    status?: Order["status"],
    prescriptionStatus?: Order["prescriptionStatus"],
    cancellationReason?: string,
  ): Promise<string | null> => {
    if (!user || user.role !== "admin") return "Only admins can change order status.";
    try {
      const updateBody: Record<string, string> = {};
      if (status) updateBody.status = status;
      if (prescriptionStatus) updateBody.prescriptionStatus = prescriptionStatus;
      if (cancellationReason) updateBody.cancellationReason = cancellationReason;

      const res = await fetch(`${API_URL}/orders/${orderId}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify(updateBody),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) return json.message || "Could not update the order. Please try again.";
    } catch (err) {
      console.warn("API update order status failed:", err);
      return "Network error. Please try again.";
    }
    setOrders((prev) =>
      prev.map((o) => {
        if (o.id !== orderId) return o;
        const updated = { ...o };
        if (status) updated.status = status;
        if (prescriptionStatus) updated.prescriptionStatus = prescriptionStatus;
        if (status === "Cancelled" && cancellationReason && o.status !== "Cancelled") {
          updated.cancellationReason = cancellationReason;
          updated.cancelledBy = "admin";
          updated.cancelledAt = new Date().toISOString();
        }
        return updated;
      })
    );
    return null;
  };

  // Customer cancels their own order. Returns an error message, or null on success.
  const cancelOrder = async (orderId: string, reason: string): Promise<string | null> => {
    if (!user?.token) return "Please sign in again.";
    try {
      const res = await fetch(`${API_URL}/orders/${orderId}/cancel`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${user.token}`,
        },
        body: JSON.stringify({ reason }),
      });
      const json = await res.json().catch(() => ({}));
      if (!res.ok || !json.success) return json.message || "Could not cancel the order. Please contact support.";
      setOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? { ...o, status: "Cancelled", cancellationReason: reason, cancelledBy: "customer", cancelledAt: new Date().toISOString() }
            : o
        )
      );
      return null;
    } catch {
      return "Network error. Please try again.";
    }
  };

  const attachPrescriptionToOrder = async (orderId: string, prescriptionUrl: string) => {
    if (user && user.token) {
      try {
        const res = await fetch(`${API_URL}/orders/${orderId}/prescription`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ prescriptionUrl }),
        });
        const json = await res.json();
        if (json.success) {
          setOrders((prev) =>
            prev.map((o) =>
              o.id === orderId
                ? { ...o, prescriptionUrl, prescriptionStatus: "Pending Review" }
                : o
            )
          );
          return true;
        }
      } catch (err) {
        console.warn("API attach prescription to order failed:", err);
      }
    }
    return false;
  };

  const updatePrescriptionStatus = async (rxId: string, status: Prescription["status"], extractedMedicines?: string[]) => {
    try {
      if (user && user.role === "admin") {
        await fetch(`${API_URL}/prescriptions/${rxId}/status`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ status, extractedMedicines }),
        });
      }
    } catch (err) {
      console.warn("API update prescription status failed:", err);
    }
    setPrescriptions((prev) =>
      prev.map((p) => {
        if (p.id === rxId) {
          const updated = { ...p, status };
          if (extractedMedicines) {
            updated.extractedMedicines = extractedMedicines;
          }
          return updated;
        }
        return p;
      })
    );
  };

  const updateProductPrice = async (productId: string, price: number, regularPrice: number): Promise<{ success: boolean; message?: string }> => {
    try {
      if (user && user.role === "admin") {
        const res = await fetch(`${API_URL}/products/${productId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ price, regularPrice }),
        });
        const json = await res.json();
        if (json.success && json.data) {
          setProducts((prev) =>
            prev.map((prod) => (prod.id === productId ? { ...prod, price, regularPrice } : prod))
          );
          return { success: true };
        } else {
          return { success: false, message: json.message || "Failed to update product price" };
        }
      }
      return { success: false, message: "Not authorized" };
    } catch (err) {
      console.warn("API update product price failed:", err);
      return { success: false, message: "Network error updating product price" };
    }
  };

  /**
   * Delete a product.
   *
   * The row is removed from local state only when the API confirms the delete.
   * Previously the response was ignored entirely and the row disappeared
   * regardless — so a 403 or a network failure looked exactly like success
   * until the admin refreshed and the product was still there.
   */
  const deleteProduct = async (
    productId: string
  ): Promise<{ success: boolean; message?: string }> => {
    if (!user || user.role !== "admin") {
      return { success: false, message: "Not authorized as admin" };
    }

    try {
      const res = await fetch(`${API_URL}/products/${productId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${user.token}` },
      });
      const json = await res.json().catch(() => null);

      if (!res.ok || !json?.success) {
        return {
          success: false,
          message: json?.message || `Failed to delete product (error ${res.status})`,
        };
      }

      setProducts((prev) => prev.filter((prod) => prod.id !== productId));
      return { success: true };
    } catch (err) {
      console.error("API delete product failed:", err);
      return { success: false, message: "Network error deleting product" };
    }
  };

  const addProduct = async (product: Product): Promise<{ success: boolean; message?: string }> => {
    try {
      if (user && user.role === "admin") {
        const res = await fetch(`${API_URL}/products`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({
            name: product.name,
            slug: product.slug,
            description: product.description,
            shortDescription: product.shortDescription,
            price: product.price,
            regularPrice: product.regularPrice,
            category: product.category,
            categoryName: product.categoryName,
            brand: product.brand,
            images: product.images,
            image: product.image,
            manufacturer: product.manufacturer,
            prescriptionRequired: product.prescriptionRequired,
            dosage: product.dosage,
            packSize: product.packSize,
            storage: product.storage,
            howToUse: product.howToUse,
            sideEffects: product.sideEffects,
            benefits: product.benefits,
            salt: product.salt,
          }),
        });
        const json = await res.json();
        if (json.success && json.data) {
          const mapped = mapApiProduct(json.data);
          setProducts((prev) => [...prev, mapped]);
          return { success: true };
        } else {
          const errMsg = json.errors ? json.errors.map((e: any) => e.message).join(", ") : json.message;
          return { success: false, message: errMsg || "Failed to add product" };
        }
      }
      return { success: false, message: "Not authorized as admin" };
    } catch (err) {
      console.warn("API add product failed:", err);
      return { success: false, message: "Network error adding product" };
    }
  };

  const updateProduct = async (product: Product): Promise<{ success: boolean; message?: string }> => {
    try {
      if (user && user.role === "admin") {
        const res = await fetch(`${API_URL}/products/${product.id}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({
            name: product.name,
            slug: product.slug,
            description: product.description,
            shortDescription: product.shortDescription,
            price: product.price,
            regularPrice: product.regularPrice,
            category: product.category,
            categoryName: product.categoryName,
            brand: product.brand,
            images: product.images,
            image: product.image,
            manufacturer: product.manufacturer,
            prescriptionRequired: product.prescriptionRequired,
            dosage: product.dosage,
            packSize: product.packSize,
            storage: product.storage,
            howToUse: product.howToUse,
            sideEffects: product.sideEffects,
            benefits: product.benefits,
            salt: product.salt,
          }),
        });
        const json = await res.json();
        if (json.success && json.data) {
          const mapped = mapApiProduct(json.data);
          setProducts((prev) =>
            prev.map((prod) => (prod.id === product.id ? mapped : prod))
          );
          return { success: true };
        } else {
          const errMsg = json.errors ? json.errors.map((e: any) => e.message).join(", ") : json.message;
          return { success: false, message: errMsg || "Failed to update product" };
        }
      }
      return { success: false, message: "Not authorized as admin" };
    } catch (err) {
      console.warn("API update product failed:", err);
      return { success: false, message: "Network error updating product" };
    }
  };

  const addCategory = async (name: string) => {
    const slug = name.toLowerCase().trim().replace(/\s+/g, "-");
    const newCat = {
      id: slug,
      name: name.trim(),
      icon: "Folder",
    };
    try {
      if (user && user.role === "admin") {
        const res = await fetch(`${API_URL}/categories`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${user.token}`,
          },
          body: JSON.stringify({ name: name.trim(), icon: "Folder" }),
        });
        const json = await res.json();
        if (json.success && json.data) {
          const mapped = {
            id: json.data.slug || json.data._id,
            name: json.data.name,
            icon: CATEGORY_ICON_MAP[json.data.slug || ""] || json.data.icon || "Folder",
          };
          setCategories((prev) => [...prev, mapped]);
          return;
        }
      }
    } catch (err) {
      console.warn("API add category failed:", err);
    }
    setCategories((prev) => [...prev, newCat]);
  };

  // ── Coupons ───────────────────────────────────────────────────────────
  const applyCoupon = (code: string) => {
    const cleanCode = code.toUpperCase().trim();
    if (cleanCode === "HEALTH2" || cleanCode === "HEALTH5") {
      setCouponCode("HEALTH2");
      setDiscountPercentage(2);
      return true;
    } else if (cleanCode === "MSCARE2" || cleanCode === "MSCARE20" || cleanCode === "MSCARE5") {
      setCouponCode("MSCARE2");
      setDiscountPercentage(2);
      return true;
    } else if (cleanCode === "REFILL2" || cleanCode === "REFILL25" || cleanCode === "REFILL5") {
      setCouponCode("REFILL2");
      setDiscountPercentage(2);
      return true;
    }
    return false;
  };

  const removeCoupon = () => {
    setCouponCode("");
    setDiscountPercentage(0);
  };

  const subscribeNewsletter = useCallback(async (email: string) => {
    try {
      const res = await fetch(`${API_URL}/newsletters`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const data = await res.json();
      return {
        success: res.ok,
        message: data.message || (res.ok ? "Subscribed successfully!" : "Failed to subscribe."),
      };
    } catch (err) {
      console.error("Newsletter error:", err);
      return { success: false, message: "Network error occurred." };
    }
  }, []);

  const getProductById = useCallback(async (id: string): Promise<Product | null> => {
    try {
      const res = await fetch(`${API_URL}/products/${id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        return mapApiProduct(data.data);
      }
      return null;
    } catch (err) {
      console.error("Get product details error:", err);
      return null;
    }
  }, []);

  return (
    <AppContext.Provider
      value={{
        activePage,
        setActivePage,
        selectedProductId,
        setSelectedProductId,
        cart,
        addToCart,
        removeFromCart,
        updateCartQty,
        clearCart,
        wishlist,
        toggleWishlist,
        user,
        login,
        loginWithGoogle,
        adminLogin,
        logout,
        signup,
        authMode,
        setAuthMode,
        otpEmail,
        setOtpEmail,
        addresses,
        addAddress,
        deleteAddress,
        orders,
        placeOrder,
        trackOrder,
        prescriptions,
        uploadPrescription,
        refreshPrescriptions,
        searchProducts,
        attachPrescriptionToOrder,
        couponCode,
        discountPercentage,
        applyCoupon,
        removeCoupon,
        addedProduct,
        setAddedProduct,
        products,
        loading,
        updateOrderStatus,
        cancelOrder,
        updatePrescriptionStatus,
        updateProductPrice,
        deleteProduct,
        addProduct,
        updateProduct,
        categories,
        addCategory,
        subscribeNewsletter,
        getProductById,
        blogs,
        blogsLoading,
        fetchBlogs,
        createBlog,
        updateBlog,
        deleteBlog,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useApp must be used within an AppProvider");
  }
  return context;
}
