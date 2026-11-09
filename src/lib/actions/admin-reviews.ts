"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export async function setReviewApprovalAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const approve = String(formData.get("approve") ?? "") === "true";
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("product_reviews").update({ is_approved: approve }).eq("id", id);
  revalidatePath("/admin/reviews");
}

export async function deleteReviewAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("product_reviews").delete().eq("id", id);
  revalidatePath("/admin/reviews");
}
