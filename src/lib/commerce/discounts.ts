import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { formatPrice } from "@/lib/utils";
import { computeDiscountCents } from "@/lib/commerce/config";

export type DiscountResult = {
  ok: boolean;
  discountCents: number;
  code?: string;
  discountCodeId?: string;
  message: string;
};

/**
 * Validates a discount code against the DB and computes the discount for a given
 * subtotal. Runs with a service-role client (discount_codes is admin-only RLS).
 * This is the single source of truth — the client's value is never trusted.
 */
export async function validateDiscount(
  admin: SupabaseClient,
  rawCode: string,
  subtotalCents: number,
): Promise<DiscountResult> {
  const code = rawCode.trim();
  if (!code) return { ok: false, discountCents: 0, message: "Enter a code." };

  const { data: row } = await admin
    .from("discount_codes")
    .select("*")
    .eq("code", code)
    .maybeSingle();

  if (!row || !row.is_active) {
    return { ok: false, discountCents: 0, message: "That code isn't valid." };
  }

  const now = Date.now();
  if (row.starts_at && new Date(row.starts_at).getTime() > now) {
    return { ok: false, discountCents: 0, message: "That code isn't active yet." };
  }
  if (row.expires_at && new Date(row.expires_at).getTime() < now) {
    return { ok: false, discountCents: 0, message: "That code has expired." };
  }
  if (row.max_redemptions != null && row.times_redeemed >= row.max_redemptions) {
    return { ok: false, discountCents: 0, message: "That code has been fully redeemed." };
  }
  if (subtotalCents < row.min_order_cents) {
    return {
      ok: false,
      discountCents: 0,
      message: `Spend at least ${formatPrice(row.min_order_cents)} to use this code.`,
    };
  }

  const discount = computeDiscountCents(row.discount_type, row.value, subtotalCents);

  return {
    ok: true,
    discountCents: discount,
    code: row.code,
    discountCodeId: row.id,
    message: `Discount applied: −${formatPrice(discount)}`,
  };
}
