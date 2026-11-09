"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Minus, Plus, Loader2, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { storageUrl } from "@/lib/images";
import { formatPrice } from "@/lib/utils";

export type SubProduct = {
  id: string;
  name: string;
  priceCents: number;
  imagePath: string | null;
};

export function SubscriptionBuilder({
  products,
  loggedIn,
}: {
  products: SubProduct[];
  loggedIn: boolean;
}) {
  const [qty, setQty] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const monthlyTotal = useMemo(
    () =>
      products.reduce((n, p) => n + p.priceCents * (qty[p.id] ?? 0), 0),
    [products, qty],
  );
  const itemCount = Object.values(qty).reduce((n, q) => n + q, 0);

  function set(id: string, next: number) {
    setQty((prev) => ({ ...prev, [id]: Math.max(0, next) }));
  }

  async function start() {
    if (itemCount === 0) return;
    if (!loggedIn) {
      window.location.href = "/sign-in?next=/subscriptions";
      return;
    }
    setLoading(true);
    setError(null);
    const items = Object.entries(qty)
      .filter(([, q]) => q > 0)
      .map(([productId, quantity]) => ({ productId, variantId: null, quantity }));
    try {
      const res = await fetch("/api/subscriptions/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ items }),
      });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setError(data.error ?? "Something went wrong.");
        setLoading(false);
        return;
      }
      window.location.href = data.url;
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  }

  if (products.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-line bg-surface/70 p-10 text-center">
        <p className="text-sm text-muted">
          Subscription products will appear here once they&apos;re added in the shop.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <ul className="space-y-3">
        {products.map((p) => {
          const url = storageUrl(p.imagePath);
          const q = qty[p.id] ?? 0;
          return (
            <li
              key={p.id}
              className="flex items-center gap-4 rounded-2xl border border-line bg-surface p-3"
            >
              <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-dark">
                {url ? (
                  <Image src={url} alt={p.name} fill sizes="64px" className="object-cover" />
                ) : (
                  <ImagePlaceholder className="h-full w-full rounded-none border-0" />
                )}
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-medium text-forest">{p.name}</p>
                <p className="text-sm text-muted">{formatPrice(p.priceCents)} / month each</p>
              </div>
              <div className="inline-flex items-center rounded-full border border-line">
                <button
                  type="button"
                  aria-label="Decrease"
                  onClick={() => set(p.id, q - 1)}
                  disabled={q <= 0}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-forest hover:bg-sage/10 disabled:opacity-40"
                >
                  <Minus className="h-3.5 w-3.5" />
                </button>
                <span className="w-7 text-center text-sm font-medium">{q}</span>
                <button
                  type="button"
                  aria-label="Increase"
                  onClick={() => set(p.id, q + 1)}
                  className="flex h-9 w-9 items-center justify-center rounded-full text-forest hover:bg-sage/10"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </li>
          );
        })}
      </ul>

      <aside className="h-fit rounded-2xl border border-line bg-surface p-6 lg:sticky lg:top-28">
        <h2 className="flex items-center gap-2 font-serif text-xl">
          <Repeat className="h-5 w-5 text-sage-dark" /> Your monthly box
        </h2>
        <div className="mt-4 flex items-center justify-between border-t border-line pt-4">
          <span className="text-sm text-muted">{itemCount} {itemCount === 1 ? "item" : "items"} / month</span>
          <span className="font-serif text-2xl text-forest">{formatPrice(monthlyTotal)}</span>
        </div>
        <p className="mt-1 text-xs text-muted">Billed monthly. Cancel any time.</p>

        <Button
          onClick={start}
          disabled={itemCount === 0 || loading}
          size="lg"
          className="mt-5 w-full"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" /> Redirecting…
            </>
          ) : loggedIn ? (
            "Start subscription"
          ) : (
            "Sign in to subscribe"
          )}
        </Button>
        {error && <p className="mt-2 text-center text-sm text-brown">{error}</p>}
        <p className="mt-3 text-center text-xs text-muted">
          Shipping and changes are managed in your account.
        </p>
      </aside>
    </div>
  );
}
