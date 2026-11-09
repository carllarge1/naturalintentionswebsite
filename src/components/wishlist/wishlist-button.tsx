"use client";

import { Heart } from "lucide-react";
import { useWishlist } from "@/components/wishlist/wishlist-provider";
import { cn } from "@/lib/utils";

export function WishlistButton({
  productId,
  variant = "icon",
  className,
}: {
  productId: string;
  variant?: "icon" | "button";
  className?: string;
}) {
  const { has, toggle, ready } = useWishlist();
  const active = has(productId);

  if (variant === "button") {
    return (
      <button
        type="button"
        onClick={() => toggle(productId)}
        aria-pressed={active}
        className={cn(
          "inline-flex items-center gap-2 rounded-full border px-5 py-2.5 text-sm font-medium transition-colors",
          active
            ? "border-brown/40 bg-brown/5 text-brown"
            : "border-sage-dark/35 text-forest hover:bg-sage/10",
          className,
        )}
      >
        <Heart className={cn("h-4 w-4", active && "fill-brown")} />
        {active ? "Saved" : "Save for later"}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => toggle(productId)}
      aria-label={active ? "Remove from wishlist" : "Add to wishlist"}
      aria-pressed={active}
      className={cn(
        "z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface/90 text-forest shadow-sm backdrop-blur-sm transition-colors hover:bg-surface",
        !ready && "opacity-0",
        className,
      )}
    >
      <Heart className={cn("h-4 w-4", active ? "fill-brown text-brown" : "text-forest/70")} />
    </button>
  );
}
