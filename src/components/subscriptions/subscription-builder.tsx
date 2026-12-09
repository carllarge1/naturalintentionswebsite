"use client";

import { useMemo, useState } from "react";
import Image from "next/image";
import { Minus, Plus, Loader2, Repeat } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Reveal } from "@/components/motion/reveal";
import { SprigBranch } from "@/components/brand/botanicals";
import { storageUrl } from "@/lib/images";
import { formatPrice, cn } from "@/lib/utils";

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
      <div className="mx-auto max-w-lg rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-10 text-center">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-sage/10 text-sage-dark">
          <Repeat className="h-5 w-5" />
        </span>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Subscription products will appear here once they&apos;re added in the shop.
        </p>
      </div>
    );
  }

  return (
    <div className="grid gap-8 lg:grid-cols-[1.6fr_1fr]">
      <ul className="space-y-3.5">
        {products.map((p, i) => {
          const url = storageUrl(p.imagePath);
          const q = qty[p.id] ?? 0;
          return (
            <Reveal as="li" key={p.id} delay={Math.min(i * 70, 350)}>
              <div
                className={cn(
                  "group flex items-center gap-4 rounded-[1.25rem] border bg-surface p-2.5 pr-3 shadow-[var(--shadow-soft)] transition-colors duration-300 sm:gap-5 sm:pr-4",
                  q > 0 ? "border-sage/60" : "border-line",
                )}
              >
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-cream-dark sm:h-20 sm:w-20">
                  {url ? (
                    <Image
                      src={url}
                      alt={p.name}
                      fill
                      sizes="80px"
                      className="object-cover transition-transform duration-700 ease-out group-hover:scale-[1.05]"
                    />
                  ) : (
                    <ImagePlaceholder className="h-full w-full rounded-none border-0" />
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-serif text-[1.05rem] leading-snug text-forest">
                    {p.name}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">
                    {formatPrice(p.priceCents)} / month each
                  </p>
                </div>
                <div className="inline-flex shrink-0 items-center rounded-full border border-line bg-surface">
                  <button
                    type="button"
                    aria-label="Decrease"
                    onClick={() => set(p.id, q - 1)}
                    disabled={q <= 0}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-sage/10 disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-7 text-center text-sm font-medium">{q}</span>
                  <button
                    type="button"
                    aria-label="Increase"
                    onClick={() => set(p.id, q + 1)}
                    className="flex h-9 w-9 items-center justify-center rounded-full text-forest transition-colors hover:bg-sage/10"
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </Reveal>
          );
        })}
      </ul>

      <Reveal
        as="aside"
        delay={120}
        className="relative h-fit overflow-hidden rounded-[1.5rem] bg-forest-deep p-6 text-cream shadow-[var(--shadow-float)] sm:p-7 lg:sticky lg:top-28"
      >
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background:
              "radial-gradient(60% 60% at 85% 0%, rgba(181,194,166,0.16), transparent 60%), radial-gradient(45% 55% at 8% 100%, rgba(192,146,63,0.08), transparent 55%)",
          }}
        />
        <SprigBranch className="pointer-events-none absolute -bottom-8 -right-7 w-32 -rotate-[150deg] text-sage/20" />

        <div className="relative">
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-light">
            Monthly subscription
          </p>
          <h2 className="mt-3 flex items-center gap-2.5 font-serif text-2xl text-cream">
            <Repeat className="h-5 w-5 shrink-0 text-sage-light" /> Your monthly box
          </h2>
          <div className="mt-5 flex items-baseline justify-between gap-3 border-t border-cream/15 pt-4">
            <span className="text-sm text-cream/70">
              {itemCount} {itemCount === 1 ? "item" : "items"} / month
            </span>
            <span className="font-serif text-3xl text-cream">
              {formatPrice(monthlyTotal)}
            </span>
          </div>
          <p className="mt-1.5 text-xs text-cream/55">Billed monthly. Cancel any time.</p>

          <Button
            onClick={start}
            disabled={itemCount === 0 || loading}
            variant="light"
            size="lg"
            className="mt-6 w-full"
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
          {error && <p className="mt-2.5 text-center text-sm text-beige">{error}</p>}
          <p className="mt-3 text-center text-xs text-cream/55">
            Shipping and changes are managed in your account.
          </p>
        </div>
      </Reveal>
    </div>
  );
}
