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
    <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
      <h2 className="px-1 font-serif text-xl">Your wishlist</h2>
      {products.length === 0 ? (
        <div className="mt-4 rounded-xl border border-dashed border-line bg-cream-dark/40 p-10 text-center">
          <p className="text-sm text-muted">You haven&apos;t saved anything yet.</p>
          <Link href="/shop" className={cn(buttonVariants({ variant: "secondary" }), "mt-4")}>
            Browse the shop
          </Link>
        </div>
      ) : (
        <div className="mt-5 grid grid-cols-2 gap-5 lg:grid-cols-3">
          {products.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      )}
    </div>
  );
}
