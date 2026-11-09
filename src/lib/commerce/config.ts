/**
 * Commerce configuration. These are sensible DEFAULTS — the owner should
 * confirm the real shipping rates. Amounts are in integer cents (AUD).
 */

export const CURRENCY = "aud";

export const SHIPPING = {
  /** Flat domestic shipping rate (AUD cents). TODO: confirm with Gina. */
  flatRateCents: 995, // $9.95
  /** Orders at or above this subtotal ship free. Set to null to disable. */
  freeThresholdCents: 7500, // $75.00
  label: "Standard shipping (Australia)",
  freeLabel: "Free shipping",
};

/** Countries we ship to (ISO alpha-2). Australia only for now. */
export const SHIP_COUNTRIES: ("AU")[] = ["AU"];

/** Compute shipping for a given subtotal. */
export function shippingForSubtotal(subtotalCents: number): number {
  if (
    SHIPPING.freeThresholdCents !== null &&
    subtotalCents >= SHIPPING.freeThresholdCents
  ) {
    return 0;
  }
  return SHIPPING.flatRateCents;
}

/**
 * Pure discount maths (no DB). `value` is a percentage (1–100) for "percentage"
 * or an amount in cents for "fixed_amount". The result is clamped to the
 * subtotal so a discount can never exceed what's being bought.
 */
export function computeDiscountCents(
  type: "percentage" | "fixed_amount",
  value: number,
  subtotalCents: number,
): number {
  const raw =
    type === "percentage" ? Math.round((subtotalCents * value) / 100) : value;
  return Math.max(0, Math.min(raw, subtotalCents));
}
