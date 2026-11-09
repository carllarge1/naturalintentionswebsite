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
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-sage-dark hover:underline">
        <ArrowLeft className="h-4 w-4" /> Manage Marketplace
      </Link>
      <h1 className="text-2xl font-semibold text-forest">Add product</h1>
      <p className="-mt-3 text-sm text-muted">
        Create the product first — then you&apos;ll be able to add photos and options.
      </p>
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <ProductForm categories={(data as Category[]) ?? []} />
      </div>
    </div>
  );
}
