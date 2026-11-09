"use client";

import Image from "next/image";
import Link from "next/link";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { CheckoutButton } from "@/components/cart/checkout-button";
import { DiscountForm } from "@/components/cart/discount-form";
import { buttonVariants } from "@/components/ui/button";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { storageUrl } from "@/lib/images";
import { formatPrice, cn } from "@/lib/utils";

export function CartView() {
  const {
    items,
    hydrated,
    subtotalCents,
    discountCents,
    updateQuantity,
    removeItem,
    count,
  } = useCart();
  const total = Math.max(0, subtotalCents - discountCents);

  if (!hydrated) {
    return <div className="h-64 animate-pulse rounded-2xl bg-cream-dark/60" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-2xl border border-dashed border-line bg-surface/70 p-12 text-center">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage/10 text-sage-dark">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <h2 className="mt-4 font-serif text-xl">Your cart is empty</h2>
        <p className="mt-2 text-sm text-muted">
          Explore our handmade natural range and add something you&apos;ll love.
        </p>
        <Link href="/shop" className={cn(buttonVariants(), "mt-6")}>
          Browse the shop
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
      {/* Items */}
      <ul className="divide-y divide-line rounded-2xl border border-line bg-surface">
        {items.map((item) => {
          const url = storageUrl(item.imagePath);
          return (
            <li key={item.key} className="flex gap-4 p-4 sm:p-5">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream-dark">
                {url ? (
                  <Image src={url} alt={item.name} fill sizes="96px" className="object-cover" />
                ) : (
                  <ImagePlaceholder className="h-full w-full rounded-none border-0" />
                )}
              </div>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <Link
                      href={`/products/${item.slug}`}
                      className="font-serif text-lg leading-snug text-forest hover:text-sage-dark"
                    >
                      {item.name}
                    </Link>
                    {item.variantLabel && (
                      <p className="text-sm text-muted">{item.variantLabel}</p>
                    )}
                  </div>
                  <button
                    type="button"
                    aria-label="Remove item"
                    onClick={() => removeItem(item.key)}
                    className="rounded-full p-2 text-muted hover:bg-brown/5 hover:text-brown"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="mt-auto flex items-center justify-between pt-3">
                  <div className="inline-flex items-center rounded-full border border-line">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => updateQuantity(item.key, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-forest hover:bg-sage/10 disabled:opacity-40"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </button>
                    <span className="w-7 text-center text-sm font-medium">{item.quantity}</span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() => updateQuantity(item.key, item.quantity + 1)}
                      disabled={!!item.maxStock && item.quantity >= item.maxStock}
                      className="flex h-9 w-9 items-center justify-center rounded-full text-forest hover:bg-sage/10 disabled:opacity-40"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <p className="font-medium text-forest">
                    {formatPrice(item.priceCents * item.quantity)}
                  </p>
                </div>
              </div>
            </li>
          );
        })}
      </ul>

      {/* Summary */}
      <aside className="h-fit rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-28">
        <h2 className="font-serif text-xl">Order summary</h2>
        <div className="mt-5">
          <DiscountForm />
        </div>
        <dl className="mt-5 space-y-3 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Subtotal ({count} {count === 1 ? "item" : "items"})</dt>
            <dd className="font-medium text-forest">{formatPrice(subtotalCents)}</dd>
          </div>
          {discountCents > 0 && (
            <div className="flex justify-between">
              <dt className="text-sage-dark">Discount</dt>
              <dd className="font-medium text-sage-dark">−{formatPrice(discountCents)}</dd>
            </div>
          )}
          <div className="flex justify-between">
            <dt className="text-muted">Shipping</dt>
            <dd className="text-muted">Calculated at checkout</dd>
          </div>
        </dl>
        <div className="mt-5 flex justify-between border-t border-line pt-4">
          <span className="font-medium text-forest">Total</span>
          <span className="font-serif text-xl text-forest">{formatPrice(total)}</span>
        </div>

        <CheckoutButton />
        <Link
          href="/shop"
          className="mt-3 block text-center text-sm font-medium text-sage-dark hover:underline"
        >
          Continue shopping
        </Link>
        <p className="mt-4 text-center text-xs text-muted">
          Prices in AUD. Totals are confirmed securely at checkout.
        </p>
      </aside>
    </div>
  );
}
