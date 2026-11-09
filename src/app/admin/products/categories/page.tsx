import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft, Trash2, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import {
  createCategoryAction,
  deleteCategoryAction,
} from "@/lib/actions/admin-products";
import type { Category } from "@/lib/types";

export const metadata: Metadata = { title: "Admin — Categories" };

export default async function AdminCategoriesPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_categories")
    .select("*")
    .order("position", { ascending: true });
  const categories = (data as Category[]) ?? [];

  return (
    <div className="mx-auto max-w-2xl space-y-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-sage-dark hover:underline">
        <ArrowLeft className="h-4 w-4" /> Manage Marketplace
      </Link>
      <h1 className="text-2xl font-semibold text-forest">Categories</h1>

      <form action={createCategoryAction} className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-end">
        <div className="flex-1">
          <label htmlFor="name" className="mb-1.5 block text-sm font-medium text-forest">
            New category
          </label>
          <Input id="name" name="name" placeholder="e.g. Shampoo Bars" required />
        </div>
        <Button type="submit">
          <Plus className="h-4 w-4" /> Add
        </Button>
      </form>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {categories.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">No categories yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {categories.map((c) => (
              <li key={c.id} className="flex items-center justify-between gap-3 px-5 py-3">
                <div>
                  <p className="font-medium text-forest">{c.name}</p>
                  <p className="text-xs text-muted">/{c.slug}</p>
                </div>
                <form action={deleteCategoryAction}>
                  <input type="hidden" name="id" value={c.id} />
                  <button type="submit" aria-label="Delete category" className="rounded-full p-2 text-muted hover:bg-brown/5 hover:text-brown">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        )}
      </div>
      <p className="text-xs text-muted">
        Deleting a category doesn&apos;t delete its products — they just become
        uncategorised.
      </p>
    </div>
  );
}
