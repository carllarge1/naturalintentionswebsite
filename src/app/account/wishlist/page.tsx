import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ProductCard } from "@/components/shop/product-card";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { cn } from "@/lib/utils";
import type { ProductListItem } from "@/lib/types";

export const metadata: Metadata = { title: "Your Wishlist" };

export default async function WishlistPage() {
  const user = await requireUser("/account/wishlist");
  const supabase = await createClient();

  const { data } = await supabase
    .from("wishlist_items")
    .select(
      "product_id, products(*, product_images(storage_path, alt_text, is_primary, position), product_categories(name, slug))",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const products = ((data ?? [])
    .map((row) => row.products)
    .filter(Boolean) as unknown as ProductListItem[]).filter((p) => p.is_published);

  return (
    <div className="rounded-[1.5rem] border border-line bg-surface p-5 sm:p-7">
      <div className="px-1">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Saved for later
        </p>
        <h2 className="mt-2 font-serif text-2xl text-forest">Your wishlist</h2>
      </div>
      {products.length === 0 ? (
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-beige-dark bg-cream-dark/40 p-10 text-center">
          <p className="text-sm leading-relaxed text-muted">
            You haven&apos;t saved anything yet.
          </p>
          <Link href="/shop" className={cn(buttonVariants({ variant: "secondary" }), "mt-5")}>
            Browse the shop
          </Link>
        </div>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
