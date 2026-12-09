"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";
import { CheckoutButton } from "@/components/cart/checkout-button";
import { DiscountForm } from "@/components/cart/discount-form";
import { buttonVariants } from "@/components/ui/button";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Reveal } from "@/components/motion/reveal";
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
    return <div className="h-64 animate-pulse rounded-[1.5rem] bg-cream-dark/60" />;
  }

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-lg rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-10 text-center sm:p-12">
        <span className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-sage/10 text-sage-dark ring-1 ring-sage/25">
          <ShoppingBag className="h-6 w-6" />
        </span>
        <h2 className="mt-5 font-serif text-2xl text-forest">
          Your cart is empty
        </h2>
        <p className="mt-2.5 text-sm leading-relaxed text-muted">
          Explore our handmade natural range and add something you&apos;ll love.
        </p>
        <Link href="/shop" className={cn(buttonVariants(), "mt-7")}>
          Browse the shop
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    );
  }

  return (
    <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
      {/* Items */}
      <ul className="space-y-4">
        {items.map((item, i) => {
          const url = storageUrl(item.imagePath);
          return (
            <Reveal as="li" key={item.key} delay={Math.min(i * 80, 320)}>
              <div className="group flex gap-4 rounded-[1.25rem] border border-line bg-surface p-2.5 shadow-[var(--shadow-soft)] sm:gap-5 sm:p-3">
                <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-cream-dark sm:h-28 sm:w-28">
                  {url ? (
                    <Image
                      src={url}
                      alt={item.name}
                      fill
                      sizes="112px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                  ) : (
                    <ImagePlaceholder className="h-full w-full rounded-none border-0" />
                  )}
                </div>

                <div className="flex min-w-0 flex-1 flex-col py-1 pr-1 sm:pr-2">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link
                        href={`/products/${item.slug}`}
                        className="link-underline pb-0.5 font-serif text-lg leading-snug text-forest"
                      >
                        {item.name}
                      </Link>
                      {item.variantLabel && (
                        <p className="mt-0.5 text-sm text-muted">{item.variantLabel}</p>
                      )}
                    </div>
                    <button
                      type="button"
                      aria-label="Remove item"
                      onClick={() => removeItem(item.key)}
                      className="shrink-0 rounded-full p-2 text-muted transition-colors hover:bg-brown/10 hover:text-brown"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="mt-auto flex flex-wrap items-center justify-between gap-x-3 gap-y-2 pt-3">
                    <div className="inline-flex items-center rounded-full border border-line bg-surface">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => updateQuantity(item.key, item.quantity - 1)}
                        disabled={item.quantity <= 1}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-sage/10 disabled:opacity-40"
                      >
                        <Minus className="h-3.5 w-3.5" />
                      </button>
                      <span className="w-7 text-center text-sm font-medium">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => updateQuantity(item.key, item.quantity + 1)}
                        disabled={!!item.maxStock && item.quantity >= item.maxStock}
                        className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-sage/10 disabled:opacity-40"
                      >
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <p className="font-serif text-lg text-forest">
                      {formatPrice(item.priceCents * item.quantity)}
                    </p>
                  </div>
                </div>
              </div>
            </Reveal>
          );
        })}
      </ul>

      {/* Summary */}
      <Reveal
        as="aside"
        delay={120}
        className="h-fit rounded-[1.5rem] border border-line bg-surface p-6 shadow-[var(--shadow-soft)] sm:p-7 lg:sticky lg:top-28"
      >
        <h2 className="font-serif text-2xl text-forest">Order summary</h2>
        <div className="mt-5 border-t border-line pt-5">
          <DiscountForm />
        </div>
        <dl className="mt-5 space-y-3 border-t border-line pt-5 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted">
              Subtotal ({count} {count === 1 ? "item" : "items"})
            </dt>
            <dd className="font-medium text-forest">{formatPrice(subtotalCents)}</dd>
          </div>
          {discountCents > 0 && (
            <div className="flex justify-between gap-3">
              <dt className="text-sage-dark">Discount</dt>
              <dd className="font-medium text-sage-dark">
                −{formatPrice(discountCents)}
              </dd>
            </div>
          )}
          <div className="flex justify-between gap-3">
            <dt className="text-muted">Shipping</dt>
            <dd className="text-muted">Calculated at checkout</dd>
          </div>
        </dl>
        <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-line pt-4">
          <span className="font-medium text-forest">Total</span>
          <span className="font-serif text-2xl text-forest">{formatPrice(total)}</span>
        </div>

        <CheckoutButton />
        <p className="mt-4 text-center">
          <Link
            href="/shop"
            className="link-underline pb-1 font-serif text-[0.95rem] italic text-forest"
          >
            Continue shopping
          </Link>
        </p>
        <p className="mt-4 text-center text-xs text-muted">
          Prices in AUD. Totals are confirmed securely at checkout.
        </p>
      </Reveal>
    </div>
  );
}
