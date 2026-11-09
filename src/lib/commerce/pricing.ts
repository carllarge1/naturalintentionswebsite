import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { primaryImage } from "@/lib/images";

export type CartLineInput = {
  productId: string;
  variantId: string | null;
  quantity: number;
};

export type PricedLine = {
  productId: string;
  variantId: string | null;
  name: string;
  variantLabel: string | null;
  sku: string | null;
  unitPriceCents: number;
  quantity: number;
  lineTotalCents: number;
  weightGrams: number | null;
  imagePath: string | null;
};

export type PricingResult = {
  lines: PricedLine[];
  subtotalCents: number;
  errors: string[];
};

/**
 * Re-prices a cart against the database using TRUSTED data (service-role).
 * The client's prices are ignored entirely — this is the single source of
 * truth for what a customer pays, and it enforces published + stock rules.
 */
export async function priceCartItems(
  admin: SupabaseClient,
  items: CartLineInput[],
): Promise<PricingResult> {
  const errors: string[] = [];
  const lines: PricedLine[] = [];

  const productIds = [...new Set(items.map((i) => i.productId))];
  if (productIds.length === 0) {
    return { lines, subtotalCents: 0, errors: ["Your cart is empty."] };
  }

  const { data: products, error } = await admin
    .from("products")
    .select(
      "id, name, sku, price_cents, weight_grams, stock_quantity, track_inventory, is_published, product_images(storage_path, is_primary, position), product_variants(id, name, value, sku, price_cents, weight_grams, stock_quantity, is_active)",
    )
    .in("id", productIds);

  if (error) {
    return { lines, subtotalCents: 0, errors: ["Could not verify your cart. Please try again."] };
  }

  type Row = NonNullable<typeof products>[number];
  const byId = new Map<string, Row>((products ?? []).map((p) => [p.id, p]));

  for (const item of items) {
    const qty = Math.max(1, Math.floor(item.quantity) || 1);
    const product = byId.get(item.productId);

    if (!product || !product.is_published) {
      errors.push("An item in your cart is no longer available.");
      continue;
    }

    let unitPrice = product.price_cents;
    let weight = product.weight_grams;
    let stock = product.stock_quantity;
    let tracked = product.track_inventory;
    let variantLabel: string | null = null;
    let sku = product.sku;

    if (item.variantId) {
      const variant = product.product_variants?.find(
        (v) => v.id === item.variantId && v.is_active,
      );
      if (!variant) {
        errors.push(`A selected option for "${product.name}" is unavailable.`);
        continue;
      }
      unitPrice = variant.price_cents ?? product.price_cents;
      weight = variant.weight_grams ?? product.weight_grams;
      stock = variant.stock_quantity;
      tracked = true;
      variantLabel = `${variant.name}: ${variant.value}`;
      sku = variant.sku ?? product.sku;
    }

    if (tracked && stock < qty) {
      errors.push(
        stock <= 0
          ? `"${product.name}" is sold out.`
          : `Only ${stock} of "${product.name}" left.`,
      );
      continue;
    }

    const img = primaryImage(product.product_images);
    lines.push({
      productId: product.id,
      variantId: item.variantId,
      name: product.name,
      variantLabel,
      sku,
      unitPriceCents: unitPrice,
      quantity: qty,
      lineTotalCents: unitPrice * qty,
      weightGrams: weight,
      imagePath: img?.storage_path ?? null,
    });
  }

  const subtotalCents = lines.reduce((n, l) => n + l.lineTotalCents, 0);
  return { lines, subtotalCents, errors };
}
