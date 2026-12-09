"use server";

import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isSiteImageKey } from "@/lib/site-images";

function revalidateMarketing() {
  revalidatePath("/");
  revalidatePath("/about");
  revalidatePath("/shop");
  revalidatePath("/admin/site-images");
}

/** Attach an uploaded photo (already in Storage) to a site-photo slot. */
export async function setSiteImageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const key = String(formData.get("key") ?? "");
  const storagePath = String(formData.get("storage_path") ?? "");
  const altText = String(formData.get("alt_text") ?? "").trim();
  if (!isSiteImageKey(key) || !storagePath) return;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("site_images")
    .select("storage_path")
    .eq("key", key)
    .maybeSingle();

  await supabase.from("site_images").upsert(
    {
      key,
      storage_path: storagePath,
      alt_text: altText || null,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "key" },
  );

  // Tidy up the replaced file (best-effort).
  if (existing?.storage_path && existing.storage_path !== storagePath) {
    await supabase.storage.from("product-images").remove([existing.storage_path]);
  }

  revalidateMarketing();
}

/** Remove a slot's photo — the storefront falls back to its placeholder. */
export async function clearSiteImageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const key = String(formData.get("key") ?? "");
  if (!isSiteImageKey(key)) return;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("site_images")
    .select("storage_path")
    .eq("key", key)
    .maybeSingle();

  if (existing?.storage_path) {
    await supabase.storage.from("product-images").remove([existing.storage_path]);
  }
  await supabase
    .from("site_images")
    .update({ storage_path: null, updated_at: new Date().toISOString() })
    .eq("key", key);

  revalidateMarketing();
}

/** Set or clear a category tile photo (product_categories.image_path). */
export async function setCategoryImageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  const storagePath = String(formData.get("storage_path") ?? ""); // empty = clear
  if (!id) return;

  const supabase = await createClient();
  const { data: existing } = await supabase
    .from("product_categories")
    .select("image_path")
    .eq("id", id)
    .maybeSingle();

  await supabase
    .from("product_categories")
    .update({ image_path: storagePath || null })
    .eq("id", id);

  if (existing?.image_path && existing.image_path !== storagePath) {
    await supabase.storage.from("product-images").remove([existing.image_path]);
  }

  revalidateMarketing();
  revalidatePath("/admin/products/categories");
}
