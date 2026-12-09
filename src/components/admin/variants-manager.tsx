"use client";

import { Trash2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { addVariantAction, deleteVariantAction } from "@/lib/actions/admin-products";
import { formatPrice } from "@/lib/utils";
import type { ProductVariant } from "@/lib/types";

export function VariantsManager({
  productId,
  variants,
  basePriceCents,
}: {
  productId: string;
  variants: ProductVariant[];
  basePriceCents: number;
}) {
  return (
    <div className="space-y-4">
      {variants.length > 0 && (
        <ul className="divide-y divide-line overflow-hidden rounded-[1.25rem] border border-line">
          {variants.map((v) => (
            <li key={v.id} className="flex items-center justify-between gap-3 px-4 py-3.5 text-sm transition-colors hover:bg-cream-dark/30">
              <div>
                <span className="font-medium text-forest">
                  {v.name}: {v.value}
                </span>
                <span className="ml-3 text-muted">
                  {formatPrice(v.price_cents ?? basePriceCents)} · {v.stock_quantity} in stock
                </span>
              </div>
              <form action={deleteVariantAction}>
                <input type="hidden" name="variant_id" value={v.id} />
                <input type="hidden" name="product_id" value={productId} />
                <button type="submit" aria-label="Delete option" className="rounded-full p-2 text-muted hover:bg-brown/5 hover:text-brown">
                  <Trash2 className="h-4 w-4" />
                </button>
              </form>
            </li>
          ))}
        </ul>
      )}

      <form action={addVariantAction} className="grid gap-3 rounded-[1.25rem] border border-dashed border-beige-dark bg-cream-dark/20 p-4 sm:grid-cols-[1fr_1fr_1fr_1fr_auto]">
        <input type="hidden" name="product_id" value={productId} />
        <Input name="name" placeholder="Option (e.g. Scent)" required />
        <Input name="value" placeholder="Value (e.g. Lavender)" required />
        <Input name="price" type="number" step="0.01" min="0" placeholder="Price (opt.)" />
        <Input name="stock_quantity" type="number" min="0" placeholder="Stock" defaultValue={0} />
        <Button type="submit" variant="secondary" size="md">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </form>
    </div>
  );
}
