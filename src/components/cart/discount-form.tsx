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
      <div className="flex items-center justify-between rounded-lg border border-sage/40 bg-sage/10 px-3 py-2 text-sm">
        <span className="inline-flex items-center gap-1.5 font-medium text-sage-dark">
          <Tag className="h-3.5 w-3.5" /> {discountCode} applied
        </span>
        <button
          type="button"
          onClick={clearDiscount}
          aria-label="Remove discount"
          className="rounded-full p-1 text-sage-dark hover:bg-sage/20"
        >
          <X className="h-3.5 w-3.5" />
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={apply} className="space-y-1.5">
      <div className="flex gap-2">
        <input
          value={code}
          onChange={(e) => {
            setCode(e.target.value);
            setMessage(null);
          }}
          placeholder="Discount code"
          className="h-10 flex-1 rounded-lg border border-line bg-surface px-3 text-sm uppercase placeholder:normal-case placeholder:text-muted/70 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
        />
        <button
          type="submit"
          disabled={busy || !code.trim()}
          className="rounded-lg border border-sage-dark/40 px-4 text-sm font-medium text-forest hover:bg-sage/10 disabled:opacity-50"
        >
          Apply
        </button>
      </div>
      {message && <p className="text-xs text-brown">{message}</p>}
    </form>
  );
}
