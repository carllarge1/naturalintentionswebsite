import type { Metadata } from "next";
import Link from "next/link";
import { Plus, Tags } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import { formatPrice, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Manage Marketplace" };

type Row = {
  id: string;
  name: string;
  price_cents: number;
  stock_quantity: number;
  track_inventory: boolean;
  is_published: boolean;
  is_featured: boolean;
  product_categories: { name: string } | null;
};

export default async function AdminProductsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("products")
    .select(
      "id, name, price_cents, stock_quantity, track_inventory, is_published, is_featured, product_categories(name)",
    )
    .order("created_at", { ascending: false });
  const products = (data as unknown as Row[]) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <header>
          <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
            Catalogue
          </p>
          <h1 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest sm:text-[2.15rem]">
            Manage Marketplace
          </h1>
        </header>
        <div className="flex gap-2">
          <Link href="/admin/products/categories" className={cn(buttonVariants({ variant: "outline" }))}>
            <Tags className="h-4 w-4" /> Categories
          </Link>
          <Link href="/admin/products/new" className={cn(buttonVariants())}>
            <Plus className="h-4 w-4" /> Add product
          </Link>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-12 text-center">
          <p className="text-sm text-muted">No products yet.</p>
          <Link href="/admin/products/new" className={cn(buttonVariants({ variant: "secondary" }), "mt-5")}>
            Add your first product
          </Link>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/50 text-left text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Product</th>
                <th className="hidden px-5 py-3.5 font-semibold sm:table-cell">Category</th>
                <th className="px-5 py-3.5 font-semibold">Price</th>
                <th className="px-5 py-3.5 font-semibold">Stock</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id} className="transition-colors hover:bg-cream-dark/30">
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="link-underline pb-0.5 font-medium text-forest"
                    >
                      {p.name}
                    </Link>
                  </td>
                  <td className="hidden px-5 py-4 text-muted sm:table-cell">
                    {p.product_categories?.name ?? "—"}
                  </td>
                  <td className="px-5 py-4 font-serif text-[1.02rem] text-forest">
                    {formatPrice(p.price_cents)}
                  </td>
                  <td className="px-5 py-4 text-muted">
                    {p.track_inventory ? p.stock_quantity : "∞"}
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      <span className={cn("rounded-full px-2.5 py-0.5 text-xs font-medium", p.is_published ? "bg-sage/20 text-sage-dark" : "bg-line/60 text-muted")}>
                        {p.is_published ? "Published" : "Draft"}
                      </span>
                      {p.is_featured && (
                        <span className="rounded-full bg-brown/10 px-2.5 py-0.5 text-xs font-medium text-brown">Featured</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
