"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

function dollarsToCents(v: FormDataEntryValue | null): number {
  const n = Number(String(v ?? "").replace(/[^0-9.]/g, ""));
  return Math.max(0, Math.round((Number.isFinite(n) ? n : 0) * 100));
}

export async function createDiscountAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const code = String(formData.get("code") ?? "").trim();
  const type = String(formData.get("discount_type") ?? "percentage");
  if (!code || (type !== "percentage" && type !== "fixed_amount")) return;

  const value =
    type === "percentage"
      ? Math.min(100, Math.max(1, parseInt(String(formData.get("value") ?? "0"), 10) || 0))
      : dollarsToCents(formData.get("value"));
  if (value <= 0) return;

  const maxRaw = String(formData.get("max_redemptions") ?? "").trim();
  const expiresRaw = String(formData.get("expires_at") ?? "").trim();

  const supabase = await createClient();
  await supabase.from("discount_codes").insert({
    code,
    discount_type: type,
    value,
    min_order_cents: dollarsToCents(formData.get("min_order")),
    max_redemptions: maxRaw ? parseInt(maxRaw, 10) : null,
    expires_at: expiresRaw ? new Date(expiresRaw).toISOString() : null,
    is_active: true,
  });
  revalidatePath("/admin/discounts");
}

export async function toggleDiscountAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const active = String(formData.get("is_active") ?? "") === "true";
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("discount_codes").update({ is_active: !active }).eq("id", id);
  revalidatePath("/admin/discounts");
}

export async function deleteDiscountAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("discount_codes").delete().eq("id", id);
  revalidatePath("/admin/discounts");
}
