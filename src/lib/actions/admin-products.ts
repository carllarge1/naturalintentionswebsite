"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export type ProductActionState = {
  ok?: boolean;
  error?: string;
  fieldErrors?: Record<string, string>;
};

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/[\s_-]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

function dollarsToCents(value: FormDataEntryValue | null): number {
  const n = Number(String(value ?? "").replace(/[^0-9.]/g, ""));
  return Math.max(0, Math.round((Number.isFinite(n) ? n : 0) * 100));
}

function intOr(value: FormDataEntryValue | null, fallback = 0): number {
  const n = parseInt(String(value ?? ""), 10);
  return Number.isFinite(n) ? Math.max(0, n) : fallback;
}

const coreSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(160),
  short_description: z.string().trim().max(300).optional().or(z.literal("")),
  description: z.string().trim().optional().or(z.literal("")),
  ingredients: z.string().trim().optional().or(z.literal("")),
  sku: z.string().trim().max(64).optional().or(z.literal("")),
});

function readCore(formData: FormData) {
  return coreSchema.safeParse({
    name: formData.get("name"),
    short_description: formData.get("short_description"),
    description: formData.get("description"),
    ingredients: formData.get("ingredients"),
    sku: formData.get("sku"),
  });
}

function productPatch(formData: FormData, core: z.infer<typeof coreSchema>) {
  const categoryId = String(formData.get("category_id") ?? "");
  return {
    name: core.name,
    short_description: core.short_description || null,
    description: core.description || null,
    ingredients: core.ingredients || null,
    sku: core.sku || null,
    price_cents: dollarsToCents(formData.get("price")),
    weight_grams: formData.get("weight_grams") ? intOr(formData.get("weight_grams")) : null,
    category_id: categoryId || null,
    stock_quantity: intOr(formData.get("stock_quantity")),
    track_inventory: formData.get("track_inventory") === "on",
    is_featured: formData.get("is_featured") === "on",
    is_published: formData.get("is_published") === "on",
  };
}

export async function createProductAction(
  _prev: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  await requireAdmin();
  const parsed = readCore(formData);
  if (!parsed.success) {
    return { error: "Please check the form.", fieldErrors: flatten(parsed.error) };
  }

  const supabase = await createClient();
  const baseSlug = slugify(parsed.data.name) || "product";
  const slug = `${baseSlug}-${Math.random().toString(36).slice(2, 6)}`;

  const { data, error } = await supabase
    .from("products")
    .insert({ ...productPatch(formData, parsed.data), slug })
    .select("id")
    .single();

  if (error || !data) return { error: error?.message ?? "Could not create product." };

  revalidatePath("/admin/products");
  redirect(`/admin/products/${data.id}?created=1`);
}

export async function updateProductAction(
  _prev: ProductActionState,
  formData: FormData,
): Promise<ProductActionState> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return { error: "Missing product." };
  const parsed = readCore(formData);
  if (!parsed.success) {
    return { error: "Please check the form.", fieldErrors: flatten(parsed.error) };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("products")
    .update(productPatch(formData, parsed.data))
    .eq("id", id);
  if (error) return { error: error.message };

  revalidatePath(`/admin/products/${id}`);
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  return { ok: true };
}

export async function deleteProductAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();

  // Best-effort: remove this product's images from storage.
  const { data: imgs } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", id);
  const paths = (imgs ?? []).map((i) => i.storage_path).filter(Boolean);
  if (paths.length) await supabase.storage.from("product-images").remove(paths);

  await supabase.from("products").delete().eq("id", id);
  revalidatePath("/admin/products");
  revalidatePath("/shop");
  redirect("/admin/products");
}

/* ---------------------------------------------------------------- Images --- */

export async function addProductImageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const productId = String(formData.get("product_id") ?? "");
  const storagePath = String(formData.get("storage_path") ?? "");
  const altText = String(formData.get("alt_text") ?? "");
  if (!productId || !storagePath) return;

  const supabase = await createClient();
  const { count } = await supabase
    .from("product_images")
    .select("*", { count: "exact", head: true })
    .eq("product_id", productId);

  await supabase.from("product_images").insert({
    product_id: productId,
    storage_path: storagePath,
    alt_text: altText || null,
    position: count ?? 0,
    is_primary: (count ?? 0) === 0, // first image becomes primary
  });

  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/shop");
}

export async function deleteProductImageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const imageId = String(formData.get("image_id") ?? "");
  const productId = String(formData.get("product_id") ?? "");
  if (!imageId) return;

  const supabase = await createClient();
  const { data: img } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("id", imageId)
    .maybeSingle();
  if (img?.storage_path) {
    await supabase.storage.from("product-images").remove([img.storage_path]);
  }
  await supabase.from("product_images").delete().eq("id", imageId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/shop");
}

export async function setPrimaryImageAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const imageId = String(formData.get("image_id") ?? "");
  const productId = String(formData.get("product_id") ?? "");
  if (!imageId || !productId) return;

  const supabase = await createClient();
  await supabase.from("product_images").update({ is_primary: false }).eq("product_id", productId);
  await supabase.from("product_images").update({ is_primary: true }).eq("id", imageId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/shop");
}

/* -------------------------------------------------------------- Variants --- */

export async function addVariantAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const productId = String(formData.get("product_id") ?? "");
  const name = String(formData.get("name") ?? "").trim();
  const value = String(formData.get("value") ?? "").trim();
  if (!productId || !name || !value) return;

  const supabase = await createClient();
  const priceRaw = formData.get("price");
  await supabase.from("product_variants").insert({
    product_id: productId,
    name,
    value,
    price_cents: priceRaw ? dollarsToCents(priceRaw) : null,
    stock_quantity: intOr(formData.get("stock_quantity")),
    is_active: true,
  });
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/shop");
}

export async function deleteVariantAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const variantId = String(formData.get("variant_id") ?? "");
  const productId = String(formData.get("product_id") ?? "");
  if (!variantId) return;
  const supabase = await createClient();
  await supabase.from("product_variants").delete().eq("id", variantId);
  revalidatePath(`/admin/products/${productId}`);
  revalidatePath("/shop");
}

/* ------------------------------------------------------------ Categories --- */

export async function createCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const name = String(formData.get("name") ?? "").trim();
  if (!name) return;
  const supabase = await createClient();
  await supabase.from("product_categories").insert({
    name,
    slug: `${slugify(name) || "category"}-${Math.random().toString(36).slice(2, 5)}`,
    description: String(formData.get("description") ?? "").trim() || null,
  });
  revalidatePath("/admin/products/categories");
  revalidatePath("/shop");
}

export async function deleteCategoryAction(formData: FormData): Promise<void> {
  await requireAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const supabase = await createClient();
  await supabase.from("product_categories").delete().eq("id", id);
  revalidatePath("/admin/products/categories");
  revalidatePath("/shop");
}

function flatten(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {};
  const fieldErrors = error.flatten().fieldErrors as Record<string, string[] | undefined>;
  for (const [k, v] of Object.entries(fieldErrors)) {
    if (v && v[0]) out[k] = v[0];
  }
  return out;
}
