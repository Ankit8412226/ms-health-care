import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { api, mapAddress, mapOrder, mapPrescription } from "@/lib/api";
import { COUPONS } from "@/lib/config";
import { deleteSecret, getJSON, getSecret, setJSON, setSecret } from "@/lib/storage";
import type { Address, CartItem, Order, Prescription, Product, User } from "@/lib/types";

const USER_KEY = "oli_user";
const CART_KEY = "oli_cart";

type PaymentDetails = { razorpayOrderId: string; razorpayPaymentId: string; razorpaySignature: string };
export type CheckoutInput = { addressId: string; payment: "cod" | "online"; prescriptionUrl?: string };

type Ctx = {
  ready: boolean;
  user: User | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithGoogle: (idToken: string) => Promise<void>;
  signup: (name: string, email: string, phone: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  /** Password for normal accounts; `confirm: "DELETE"` for Google-only accounts. */
  deleteAccount: (proof: { password?: string; confirm?: string }) => Promise<void>;

  cart: CartItem[];
  cartCount: number;
  addToCart: (p: Product, qty?: number) => void;
  setQuantity: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  coupon: { code: string; percent: number } | null;
  applyCoupon: (code: string) => boolean;
  removeCoupon: () => void;

  addresses: Address[];
  loadAddresses: () => Promise<void>;
  addAddress: (a: Omit<Address, "id">) => Promise<Address>;
  deleteAddress: (id: string) => Promise<void>;

  orders: Order[];
  loadOrders: () => Promise<void>;
  createRazorpayOrder: (input: CheckoutInput) => Promise<{ id: string; amount: number; currency: string; keyId: string }>;
  placeOrder: (input: CheckoutInput, payment?: PaymentDetails) => Promise<Order>;
  cancelOrder: (orderId: string, reason: string) => Promise<void>;

  prescriptions: Prescription[];
  loadPrescriptions: () => Promise<void>;
  savePrescription: (name: string, url: string) => Promise<Prescription>;
};

const AppContext = createContext<Ctx | null>(null);

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [coupon, setCoupon] = useState<{ code: string; percent: number } | null>(null);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [prescriptions, setPrescriptions] = useState<Prescription[]>([]);
  const cartLoaded = useRef(false);

  // Restore the session and cart on launch.
  useEffect(() => {
    (async () => {
      try {
        const raw = await getSecret(USER_KEY);
        if (raw) setUser(JSON.parse(raw));
      } catch {}
      const saved = await getJSON<CartItem[]>(CART_KEY);
      if (saved) setCart(saved);
      cartLoaded.current = true;
      setReady(true);
    })();
  }, []);

  useEffect(() => {
    if (cartLoaded.current) setJSON(CART_KEY, cart).catch(() => {});
  }, [cart]);

  const token = user?.token;

  // ── Auth ────────────────────────────────────────────────────────────────
  const saveUser = async (data: any, phone?: string) => {
    const u: User = {
      name: data.name,
      email: data.email,
      phone: data.phone || phone || "",
      token: data.token,
      role: data.role,
      hasPassword: data.hasPassword !== false,
    };
    setUser(u);
    await setSecret(USER_KEY, JSON.stringify(u));
  };

  const login = useCallback(async (email: string, password: string) => {
    const json = await api<any>("/auth/login", { method: "POST", body: { email: email.trim(), password } });
    await saveUser(json.data);
  }, []);

  const loginWithGoogle = useCallback(async (idToken: string) => {
    const json = await api<any>("/auth/google", { method: "POST", body: { idToken } });
    await saveUser(json.data);
  }, []);

  const signup = useCallback(async (name: string, email: string, phone: string, password: string) => {
    const json = await api<any>("/auth/register", {
      method: "POST",
      body: { name: name.trim(), email: email.trim(), phone: phone.trim(), password },
    });
    await saveUser(json.data, phone.trim());
  }, []);

  const logout = useCallback(async () => {
    setUser(null);
    setAddresses([]);
    setOrders([]);
    setPrescriptions([]);
    await deleteSecret(USER_KEY);
  }, []);

  const deleteAccount = useCallback(
    async (proof: { password?: string; confirm?: string }) => {
      await api("/auth/me", { method: "DELETE", token, body: proof });
      await logout();
    },
    [token, logout]
  );

  // ── Cart ────────────────────────────────────────────────────────────────
  const addToCart = useCallback((p: Product, qty = 1) => {
    setCart((prev) => {
      const found = prev.find((i) => i.product._id === p._id);
      if (found) return prev.map((i) => (i.product._id === p._id ? { ...i, quantity: Math.min(i.quantity + qty, 99) } : i));
      return [...prev, { product: p, quantity: qty }];
    });
  }, []);
  const setQuantity = useCallback((id: string, qty: number) => {
    setCart((prev) =>
      qty <= 0 ? prev.filter((i) => i.product._id !== id) : prev.map((i) => (i.product._id === id ? { ...i, quantity: Math.min(qty, 99) } : i))
    );
  }, []);
  const removeFromCart = useCallback((id: string) => setCart((prev) => prev.filter((i) => i.product._id !== id)), []);
  const clearCart = useCallback(() => {
    setCart([]);
    setCoupon(null);
  }, []);
  const applyCoupon = useCallback((code: string) => {
    const c = COUPONS[code.toUpperCase().trim()];
    if (!c) return false;
    setCoupon(c);
    return true;
  }, []);
  const removeCoupon = useCallback(() => setCoupon(null), []);

  // ── Addresses ───────────────────────────────────────────────────────────
  const loadAddresses = useCallback(async () => {
    if (!token) return;
    const json = await api<any>("/addresses", { token });
    setAddresses((json.data || []).map(mapAddress));
  }, [token]);

  const addAddress = useCallback(
    async (a: Omit<Address, "id">) => {
      const json = await api<any>("/addresses", { method: "POST", token, body: a });
      const saved = mapAddress(json.data);
      setAddresses((prev) => (saved.isDefault ? prev.map((x) => ({ ...x, isDefault: false })) : prev).concat(saved));
      return saved;
    },
    [token]
  );

  const deleteAddress = useCallback(
    async (id: string) => {
      await api(`/addresses/${id}`, { method: "DELETE", token });
      setAddresses((prev) => prev.filter((a) => a.id !== id));
    },
    [token]
  );

  // ── Orders ──────────────────────────────────────────────────────────────
  const loadOrders = useCallback(async () => {
    if (!token) return;
    const json = await api<any>("/orders/myorders?limit=50", { token });
    setOrders((json.data || []).map(mapOrder));
  }, [token]);

  const orderBody = (input: CheckoutInput) => ({
    addressId: input.addressId,
    items: cart.map((i) => ({ productId: i.product._id, quantity: i.quantity })),
    prescriptionUrl: input.prescriptionUrl || undefined,
    couponCode: coupon?.code,
  });

  const createRazorpayOrder = async (input: CheckoutInput) => {
    const json = await api<any>("/orders/razorpay-order", { method: "POST", token, body: orderBody(input) });
    return json.data;
  };

  const placeOrder = async (input: CheckoutInput, payment?: PaymentDetails) => {
    const json = await api<any>("/orders", {
      method: "POST",
      token,
      body: {
        ...orderBody(input),
        paymentMethod: input.payment === "cod" ? "COD" : "Online",
        paymentDetails: payment ? { transactionId: payment.razorpayPaymentId, ...payment } : undefined,
      },
    });
    const order = mapOrder(json.data);
    // The response has product ids only; keep the cart's product details for display.
    order.items = cart.map((i) => ({ product: i.product, quantity: i.quantity }));
    setOrders((prev) => [order, ...prev.filter((o) => o.id !== order.id)]);
    clearCart();
    return order;
  };

  const cancelOrder = useCallback(
    async (orderId: string, reason: string) => {
      await api(`/orders/${orderId}/cancel`, { method: "PUT", token, body: { reason } });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: "Cancelled", cancellationReason: reason, cancelledBy: "customer" } : o))
      );
    },
    [token]
  );

  // ── Prescriptions ───────────────────────────────────────────────────────
  const loadPrescriptions = useCallback(async () => {
    if (!token) return;
    const json = await api<any>("/prescriptions/myprescriptions?limit=50", { token });
    setPrescriptions((json.data || []).map(mapPrescription));
  }, [token]);

  const savePrescription = useCallback(
    async (name: string, url: string) => {
      const json = await api<any>("/prescriptions", { method: "POST", token, body: { name, url } });
      const rx = mapPrescription(json.data);
      setPrescriptions((prev) => [rx, ...prev]);
      return rx;
    },
    [token]
  );

  // Load account data whenever someone signs in.
  useEffect(() => {
    if (!token) return;
    let alive = true;
    (async () => {
      const [a, o, r] = await Promise.allSettled([
        api<any>("/addresses", { token }),
        api<any>("/orders/myorders?limit=50", { token }),
        api<any>("/prescriptions/myprescriptions?limit=50", { token }),
      ]);
      if (!alive) return;
      if (a.status === "fulfilled") setAddresses((a.value.data || []).map(mapAddress));
      if (o.status === "fulfilled") setOrders((o.value.data || []).map(mapOrder));
      if (r.status === "fulfilled") setPrescriptions((r.value.data || []).map(mapPrescription));
    })();
    return () => {
      alive = false;
    };
  }, [token]);

  const cartCount = useMemo(() => cart.reduce((s, i) => s + i.quantity, 0), [cart]);

  const value: Ctx = {
    ready,
    user,
    login,
    loginWithGoogle,
    signup,
    logout,
    deleteAccount,
    cart,
    cartCount,
    addToCart,
    setQuantity,
    removeFromCart,
    clearCart,
    coupon,
    applyCoupon,
    removeCoupon,
    addresses,
    loadAddresses,
    addAddress,
    deleteAddress,
    orders,
    loadOrders,
    createRazorpayOrder,
    placeOrder,
    cancelOrder,
    prescriptions,
    loadPrescriptions,
    savePrescription,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}
