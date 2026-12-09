"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Minus, Plus, ShoppingBag, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { formatPrice, cn } from "@/lib/utils";

export type PurchaseVariant = {
  id: string;
  name: string;
  value: string;
  priceCents: number | null;
  weightGrams: number | null;
  stock: number;
};

export type PurchaseProduct = {
  id: string;
  slug: string;
  name: string;
  priceCents: number;
  weightGrams: number | null;
  stock: number;
  trackInventory: boolean;
  imagePath: string | null;
  variants: PurchaseVariant[];
};

export function ProductPurchase({ product }: { product: PurchaseProduct }) {
  const { addItem } = useCart();
  const hasVariants = product.variants.length > 0;
  const [variantId, setVariantId] = useState<string | null>(null);
  const [qty, setQty] = useState(1);
  const [added, setAdded] = useState(false);

  const selected = useMemo(
    () => product.variants.find((v) => v.id === variantId) ?? null,
    [product.variants, variantId],
  );

  const price = selected?.priceCents ?? product.priceCents;
  const weight = selected?.weightGrams ?? product.weightGrams;
  const stock = selected ? selected.stock : product.stock;
  const tracked = selected ? true : product.trackInventory;
  const inStock = !tracked || stock > 0;
  const needsVariant = hasVariants && !selected;
  const maxStock = tracked ? stock : null;
  const attributeName = hasVariants ? product.variants[0].name : null;

  function onAdd() {
    if (needsVariant || !inStock) return;
    addItem(
      {
        productId: product.id,
        variantId: selected?.id ?? null,
        slug: product.slug,
        name: product.name,
        variantLabel: selected ? `${selected.name}: ${selected.value}` : null,
        priceCents: price,
        imagePath: product.imagePath,
        weightGrams: weight,
        maxStock,
      },
      qty,
    );
    setAdded(true);
    setTimeout(() => setAdded(false), 2500);
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline gap-3 border-b border-line pb-5">
        <span className="font-serif text-4xl leading-none text-forest">
          {formatPrice(price)}
        </span>
        {weight ? <span className="text-sm text-muted">· {weight}g</span> : null}
      </div>

      {hasVariants && (
        <div>
          <p className="mb-2.5 text-sm font-medium text-forest">
            {attributeName}
            {needsVariant && (
              <span className="serif-italic ml-2 text-xs font-normal text-brown">
                Please select
              </span>
            )}
          </p>
          <div className="flex flex-wrap gap-2">
            {product.variants.map((v) => {
              const vInStock = v.stock > 0;
              const active = v.id === variantId;
              return (
                <button
                  key={v.id}
                  type="button"
                  disabled={!vInStock}
                  onClick={() => setVariantId(v.id)}
                  aria-pressed={active}
                  className={cn(
                    "rounded-full border px-4 py-2 text-sm font-medium transition-all duration-300",
                    active
                      ? "border-forest bg-forest text-cream shadow-[var(--shadow-soft)]"
                      : "border-line bg-surface text-forest hover:border-sage/60",
                    !vInStock && "cursor-not-allowed text-muted line-through opacity-60",
                  )}
                >
                  {v.value}
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* Quantity + stock */}
      <div className="flex flex-wrap items-center gap-4">
        <div className="inline-flex items-center rounded-full border border-line bg-surface shadow-[var(--shadow-soft)]">
          <button
            type="button"
            aria-label="Decrease quantity"
            onClick={() => setQty((q) => Math.max(1, q - 1))}
            disabled={qty <= 1}
            className="flex h-11 w-11 items-center justify-center rounded-full text-forest transition-colors hover:bg-sage/10 disabled:opacity-40"
          >
            <Minus className="h-4 w-4" />
          </button>
          <span
            aria-live="polite"
            className="w-10 text-center font-serif text-base text-forest"
          >
            {qty}
          </span>
          <button
            type="button"
            aria-label="Increase quantity"
            onClick={() =>
              setQty((q) => (maxStock ? Math.min(maxStock, q + 1) : q + 1))
            }
            disabled={!!maxStock && qty >= maxStock}
            className="flex h-11 w-11 items-center justify-center rounded-full text-forest transition-colors hover:bg-sage/10 disabled:opacity-40"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>

        {inStock ? (
          tracked && stock <= 5 && !needsVariant ? (
            <span className="serif-italic text-sm text-brown">
              Only {stock} left
            </span>
          ) : (
            <span className="inline-flex items-center gap-2 text-sm text-sage-dark">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-sage-dark" />
              In stock
            </span>
          )
        ) : (
          <span className="text-sm font-medium text-brown">Sold out</span>
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <Button
          type="button"
          size="lg"
          onClick={onAdd}
          disabled={!inStock || needsVariant}
          className="sm:min-w-56"
        >
          {added ? (
            <>
              <Check className="h-4 w-4" /> Added to cart
            </>
          ) : (
            <>
              <ShoppingBag className="h-4 w-4" />
              {inStock ? "Add to cart" : "Sold out"}
            </>
          )}
        </Button>
        {added && (
          <Link
            href="/cart"
            className="link-underline pb-0.5 font-serif text-[0.95rem] italic text-sage-dark"
          >
            View cart →
          </Link>
        )}
      </div>
    </div>
  );
}
