import type { OrderStatus } from "./types";

export const STATUS_TONE: Record<OrderStatus, "gray" | "amber" | "blue" | "green" | "red"> = {
  Placed: "gray",
  Processing: "amber",
  "Out for Delivery": "blue",
  Delivered: "green",
  Cancelled: "red",
};

/** Same list as the website (src/components/ui/CancelOrderModal.tsx). */
export const CANCEL_REASONS = [
  "Ordered by mistake",
  "Found a better price elsewhere",
  "Delivery is taking too long",
  "Doctor changed the medicine",
  "Prescription not available",
  "Want to change address or quantity",
];

/** Customers can cancel only before the order is handed to the courier (backend rule). */
export const canCancel = (o: { status: OrderStatus; awbCode?: string }) => (o.status === "Placed" || o.status === "Processing") && !o.awbCode;
