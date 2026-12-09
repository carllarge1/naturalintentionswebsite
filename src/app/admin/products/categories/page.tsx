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
import { CategoryImageButton } from "@/components/admin/category-image-button";
import { storageUrl } from "@/lib/images";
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
      <Link
        href="/admin/products"
        className="group inline-flex items-center gap-1.5 text-sm font-medium text-sage-dark"
      >
        <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
        <span className="link-underline pb-0.5">Manage Marketplace</span>
      </Link>

      <header>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Catalogue
        </p>
        <h1 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest">
          Categories
        </h1>
      </header>

      <form
        action={createCategoryAction}
        className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-5 sm:flex-row sm:items-end sm:p-6"
      >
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

      {categories.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-8 text-center">
          <p className="text-sm text-muted">No categories yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <ul className="divide-y divide-line">
            {categories.map((c) => (
              <li
                key={c.id}
                className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 transition-colors hover:bg-cream-dark/30"
              >
                <div className="min-w-32">
                  <p className="font-serif text-[1.02rem] text-forest">{c.name}</p>
                  <p className="mt-0.5 text-xs text-muted">/{c.slug}</p>
                </div>
                <CategoryImageButton
                  categoryId={c.id}
                  name={c.name}
                  currentUrl={storageUrl(c.image_path)}
                />
                <form action={deleteCategoryAction}>
                  <input type="hidden" name="id" value={c.id} />
                  <button
                    type="submit"
                    aria-label="Delete category"
                    className="rounded-full p-2 text-muted transition-colors hover:bg-brown/5 hover:text-brown"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </div>
      )}
      <p className="text-xs text-muted">
        Deleting a category doesn&apos;t delete its products — they just become
        uncategorised.
      </p>
    </div>
  );
}
