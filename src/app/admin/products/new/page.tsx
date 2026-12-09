import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { createClient } from "@/lib/supabase/server";
import type { Category } from "@/lib/types";

export const metadata: Metadata = { title: "Admin — New product" };

export default async function NewProductPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("product_categories")
    .select("*")
    .order("position", { ascending: true });

  return (
    <div className="mx-auto max-w-3xl space-y-6">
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
          Add product
        </h1>
        <p className="mt-1.5 text-sm text-muted">
          Create the product first — then you&apos;ll be able to add photos and options.
        </p>
      </header>

      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="mb-5 border-b border-line pb-4 font-serif text-lg text-forest">
          Details
        </h2>
        <ProductForm categories={(data as Category[]) ?? []} />
      </div>
    </div>
  );
}
