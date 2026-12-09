"use client";

import { useState } from "react";
import { X, Tag } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

export function DiscountForm() {
  const { subtotalCents, discountCode, discountCents, applyDiscount, clearDiscount } =
    useCart();
  const [code, setCode] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function apply(e: React.FormEvent) {
    e.preventDefault();
    if (!code.trim()) return;
    setBusy(true);
    setMessage(null);
    try {
      const res = await fetch("/api/discount/validate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code: code.trim(), subtotalCents }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        discountCents: number;
        code?: string;
        message: string;
      };
      if (data.ok && data.code) {
        applyDiscount(data.code, data.discountCents);
        setCode("");
      } else {
        setMessage(data.message);
      }
    } catch {
      setMessage("Could not check that code.");
    } finally {
      setBusy(false);
    }
  }

  if (discountCode && discountCents > 0) {
    return (
      <div className="flex items-center justify-between gap-2 rounded-full border border-sage/40 bg-sage/10 py-1.5 pl-4 pr-1.5 text-sm">
        <span className="inline-flex min-w-0 items-center gap-1.5 font-medium text-sage-dark">
          <Tag className="h-3.5 w-3.5 shrink-0" />{" "}
          <span className="truncate">{discountCode} applied</span>
        </span>
        <button
          type="button"
          onClick={clearDiscount}
          aria-label="Remove discount"
          className="shrink-0 rounded-full p-1.5 text-sage-dark transition-colors hover:bg-sage/20"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={apply} className="space-y-2">
      <label htmlFor="cart-discount-code" className="sr-only">
        Discount code
      </label>
      <div className="flex gap-2">
        <input
          id="cart-discount-code"
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setMessage(null);
          }}
          placeholder="Discount code"
          className="h-11 w-full min-w-0 flex-1 rounded-full border border-line bg-cream/70 px-4 text-sm uppercase transition-colors placeholder:normal-case placeholder:text-muted/70 focus:border-sage focus:bg-surface focus:outline-none focus:ring-2 focus:ring-sage/30"
        />
        <button
          type="submit"
          disabled={busy || !code.trim()}
          className="h-11 shrink-0 rounded-full border border-forest/25 px-5 text-sm font-medium text-forest transition-colors hover:border-forest/60 hover:bg-sage/10 disabled:pointer-events-none disabled:opacity-50"
        >
          Apply
        </button>
      </div>
      {message && <p className="px-1 text-xs text-brown">{message}</p>}
    </form>
  );
}
