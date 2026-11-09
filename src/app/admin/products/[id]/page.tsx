import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink, CheckCircle2 } from "lucide-react";
import { ProductForm } from "@/components/admin/product-form";
import { ImagesManager } from "@/components/admin/images-manager";
import { VariantsManager } from "@/components/admin/variants-manager";
import { DeleteProductButton } from "@/components/admin/delete-product-button";
import { createClient } from "@/lib/supabase/server";
import type { Category, Product, ProductImage, ProductVariant } from "@/lib/types";

export const metadata: Metadata = { title: "Admin — Edit product" };

export default async function EditProductPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { id } = await params;
  const { created } = await searchParams;
  const supabase = await createClient();

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase
      .from("products")
      .select("*, product_images(*), product_variants(*)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("product_categories").select("*").order("position", { ascending: true }),
  ]);

  if (!product) notFound();

  const images = (product.product_images as ProductImage[]) ?? [];
  const variants = ((product.product_variants as ProductVariant[]) ?? []).sort(
    (a, b) => a.position - b.position,
  );

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link href="/admin/products" className="inline-flex items-center gap-1.5 text-sm text-sage-dark hover:underline">
        <ArrowLeft className="h-4 w-4" /> Manage Marketplace
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold text-forest">{product.name}</h1>
        {product.is_published && (
          <Link href={`/products/${product.slug}`} className="inline-flex items-center gap-1.5 text-sm text-sage-dark hover:underline">
            <ExternalLink className="h-4 w-4" /> View in shop
          </Link>
        )}
      </div>

      {created && (
        <div className="flex items-center gap-2 rounded-xl border border-sage/40 bg-sage/10 px-4 py-3 text-sm text-sage-dark">
          <CheckCircle2 className="h-4 w-4" />
          Product created. Add photos and options below, then publish when ready.
        </div>
      )}

      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="mb-4 font-serif text-lg">Details</h2>
        <ProductForm categories={(categories as Category[]) ?? []} product={product as Product} />
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="mb-1 font-serif text-lg">Photos</h2>
        <p className="mb-4 text-sm text-muted">The first image (or the one you star) is the main product photo.</p>
        <ImagesManager productId={product.id} images={images} />
      </section>

      <section className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="mb-1 font-serif text-lg">Options / variants</h2>
        <p className="mb-4 text-sm text-muted">
          Add options like scents or sizes. Leave empty if the product has none.
        </p>
        <VariantsManager
          productId={product.id}
          variants={variants}
          basePriceCents={product.price_cents}
        />
      </section>

      <section className="rounded-2xl border border-brown/20 bg-brown/5 p-6">
        <h2 className="font-serif text-lg text-brown">Danger zone</h2>
        <p className="mb-4 mt-1 text-sm text-muted">Permanently delete this product and its images.</p>
        <DeleteProductButton productId={product.id} productName={product.name} />
      </section>
    </div>
  );
}
