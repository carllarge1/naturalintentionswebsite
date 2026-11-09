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
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-forest sm:text-3xl">Manage Marketplace</h1>
        <div className="flex gap-2">
          <Link href="/admin/products/categories" className={cn(buttonVariants({ variant: "outline" }))}>
            <Tags className="h-4 w-4" /> Categories
          </Link>
          <Link href="/admin/products/new" className={cn(buttonVariants())}>
            <Plus className="h-4 w-4" /> Add product
          </Link>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {products.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm text-muted">No products yet.</p>
            <Link href="/admin/products/new" className={cn(buttonVariants({ variant: "secondary" }), "mt-4")}>
              Add your first product
            </Link>
          </div>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/40 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Product</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Category</th>
                <th className="px-4 py-3 font-medium">Price</th>
                <th className="px-4 py-3 font-medium">Stock</th>
                <th className="px-4 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-cream-dark/30">
                  <td className="px-4 py-3">
                    <Link href={`/admin/products/${p.id}`} className="font-medium text-sage-dark hover:underline">
                      {p.name}
                    </Link>
                  </td>
                  <td className="hidden px-4 py-3 text-muted sm:table-cell">
                    {p.product_categories?.name ?? "—"}
                  </td>
                  <td className="px-4 py-3 text-forest">{formatPrice(p.price_cents)}</td>
                  <td className="px-4 py-3 text-muted">
                    {p.track_inventory ? p.stock_quantity : "∞"}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1.5">
                      <span className={cn("rounded-full px-2 py-0.5 text-xs font-medium", p.is_published ? "bg-sage/20 text-sage-dark" : "bg-line/60 text-muted")}>
                        {p.is_published ? "Published" : "Draft"}
                      </span>
                      {p.is_featured && (
                        <span className="rounded-full bg-brown/10 px-2 py-0.5 text-xs font-medium text-brown">Featured</span>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
