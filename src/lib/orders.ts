export type OrderStatus =
  | "awaiting_payment"
  | "paid"
  | "processing"
  | "preparing_shipment"
  | "dispatched"
  | "delivered"
  | "cancelled"
  | "refunded";

export const ORDER_STATUS_META: Record<
  OrderStatus,
  { label: string; tone: "neutral" | "amber" | "green" | "blue" | "red" }
> = {
  awaiting_payment: { label: "Awaiting payment", tone: "amber" },
  paid: { label: "Paid", tone: "blue" },
  processing: { label: "Processing", tone: "blue" },
  preparing_shipment: { label: "Preparing shipment", tone: "blue" },
  dispatched: { label: "Dispatched", tone: "green" },
  delivered: { label: "Delivered", tone: "green" },
  cancelled: { label: "Cancelled", tone: "red" },
  refunded: { label: "Refunded", tone: "neutral" },
};

/** The statuses an admin can move an order through, in order. */
export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "awaiting_payment",
  "paid",
  "processing",
  "preparing_shipment",
  "dispatched",
  "delivered",
  "cancelled",
  "refunded",
];

const TONE_CLASSES: Record<string, string> = {
  neutral: "bg-line/60 text-muted",
  amber: "bg-beige text-brown",
  green: "bg-sage/20 text-sage-dark",
  blue: "bg-sage/15 text-sage-dark",
  red: "bg-brown/10 text-brown",
};

export function statusBadgeClass(status: OrderStatus): string {
  const tone = ORDER_STATUS_META[status]?.tone ?? "neutral";
  return TONE_CLASSES[tone];
}

export function statusLabel(status: OrderStatus): string {
  return ORDER_STATUS_META[status]?.label ?? status;
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}
