"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient } from "@/lib/supabase/admin";

const schema = z.object({
  productId: z.string().uuid(),
  slug: z.string(),
  rating: z.coerce.number().int().min(1).max(5),
  title: z.string().trim().max(120).optional().or(z.literal("")),
  body: z.string().trim().max(2000).optional().or(z.literal("")),
});

export type ReviewActionState = { ok?: boolean; error?: string; message?: string };

export async function submitReviewAction(
  _prev: ReviewActionState,
  formData: FormData,
): Promise<ReviewActionState> {
  const user = await requireUser("/shop");
  const parsed = schema.safeParse({
    productId: formData.get("productId"),
    slug: formData.get("slug"),
    rating: formData.get("rating"),
    title: formData.get("title"),
    body: formData.get("body"),
  });
  if (!parsed.success) return { error: "Please choose a rating and try again." };

  const supabase = await createClient();

  // Verified purchase? (reads the user's own orders under RLS)
  const { data: purchased } = await supabase
    .from("order_items")
    .select("order_id, orders!inner(user_id, status)")
    .eq("product_id", parsed.data.productId)
    .eq("orders.user_id", user.id)
    .in("orders.status", ["paid", "processing", "preparing_shipment", "dispatched", "delivered"])
    .limit(1);

  const isVerified = Boolean(purchased && purchased.length > 0);
  const orderId = purchased?.[0]?.order_id ?? null;

  // Insert via service role so we control the approval flag (clients can't).
  const admin = createAdminClient();
  const { error } = await admin.from("product_reviews").upsert(
    {
      product_id: parsed.data.productId,
      user_id: user.id,
      order_id: orderId,
      rating: parsed.data.rating,
      title: parsed.data.title || null,
      body: parsed.data.body || null,
      is_approved: isVerified, // verified purchases publish immediately
      updated_at: new Date().toISOString(),
    },
    { onConflict: "product_id,user_id" },
  );

  if (error) return { error: "Could not save your review." };

  revalidatePath(`/products/${parsed.data.slug}`);
  return {
    ok: true,
    message: isVerified
      ? "Thank you! Your review is now live."
      : "Thank you! Your review will appear once approved.",
  };
}
