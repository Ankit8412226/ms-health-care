export type Product = {
  _id: string;
  name: string;
  slug?: string;
  description?: string;
  shortDescription?: string;
  price: number;
  regularPrice: number;
  category?: string;
  categoryName?: string;
  brand?: string;
  image?: string;
  images?: { src: string; alt?: string }[];
  salt?: string;
  dosage?: string;
  manufacturer?: string;
  prescriptionRequired?: boolean;
  packSize?: string;
  storage?: string;
  howToUse?: string;
  sideEffects?: string[];
  benefits?: string;
};

export type Category = { _id: string; name: string; slug: string };

export type User = { name: string; email: string; phone: string; token: string; role?: string; hasPassword?: boolean };

export type Address = {
  id: string;
  name: string;
  phone: string;
  flat: string;
  area: string;
  city: string;
  pincode: string;
  isDefault: boolean;
};

export type CartItem = { product: Product; quantity: number };

export type OrderStatus = "Placed" | "Processing" | "Out for Delivery" | "Delivered" | "Cancelled";

export type Order = {
  id: string;
  items: { product: Product; quantity: number }[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  address?: Partial<Address>;
  paymentMethod: string;
  paymentStatus?: "Pending" | "Paid" | "Failed";
  status: OrderStatus;
  createdAt: string;
  prescriptionUrl?: string;
  prescriptionStatus?: "Pending Review" | "Approved" | "Rejected";
  cancellationReason?: string;
  cancelledBy?: "customer" | "admin";
  awbCode?: string;
  courierName?: string;
  trackingUrl?: string;
};

export type Prescription = {
  id: string;
  name: string;
  url: string;
  status: "Processing (OCR)" | "Verified" | "Rejected";
  createdAt: string;
};
