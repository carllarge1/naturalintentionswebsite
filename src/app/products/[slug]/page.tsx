import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight, Leaf, Scale } from "lucide-react";
import { Container } from "@/components/ui/container";
import { SectionHeading } from "@/components/marketing/section-heading";
import { ProductGallery, type GalleryImage } from "@/components/shop/product-gallery";
import { ProductPurchase } from "@/components/shop/product-purchase";
import { ProductCard } from "@/components/shop/product-card";
import { Stars } from "@/components/reviews/stars";
import { ReviewForm } from "@/components/reviews/review-form";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import {
  getProductBySlug,
  getRelatedProducts,
  getProductReviews,
} from "@/lib/queries/products";
import { getCurrentUser } from "@/lib/auth";
import { storageUrl, primaryImage } from "@/lib/images";
import { formatDate } from "@/lib/orders";
import { JsonLd } from "@/components/seo/json-ld";
import { RecentlyViewed } from "@/components/shop/recently-viewed";
import { publicEnv } from "@/lib/env";
import { isInStock } from "@/lib/types";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) return { title: "Product not found" };
  const url = storageUrl(primaryImage(product.product_images)?.storage_path);
  return {
    title: product.name,
    description:
      product.short_description ?? `${product.name} — handmade natural soap.`,
    openGraph: url ? { images: [url] } : undefined,
  };
}

export default async function ProductPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);
  if (!product) notFound();

  const galleryImages: GalleryImage[] = [...product.product_images]
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || a.position - b.position)
    .map((img) => ({
      url: storageUrl(img.storage_path)!,
      alt: img.alt_text || product.name,
    }))
    .filter((i) => Boolean(i.url));

  const [related, { reviews, average, count }, user] = await Promise.all([
    getRelatedProducts(product.id, product.category_id, 4),
    getProductReviews(product.id),
    getCurrentUser(),
  ]);

  const purchase = {
    id: product.id,
    slug: product.slug,
    name: product.name,
    priceCents: product.price_cents,
    weightGrams: product.weight_grams,
    stock: product.stock_quantity,
    trackInventory: product.track_inventory,
    imagePath: primaryImage(product.product_images)?.storage_path ?? null,
    variants: [...product.product_variants]
      .filter((v) => v.is_active)
      .sort((a, b) => a.position - b.position)
      .map((v) => ({
        id: v.id,
        name: v.name,
        value: v.value,
        priceCents: v.price_cents,
        weightGrams: v.weight_grams,
        stock: v.stock_quantity,
      })),
  };

  const primaryUrl = storageUrl(primaryImage(product.product_images)?.storage_path);
  const available = isInStock(product.stock_quantity, product.track_inventory);
  const productJsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.short_description ?? product.description ?? undefined,
    ...(primaryUrl ? { image: [primaryUrl] } : {}),
    ...(product.sku ? { sku: product.sku } : {}),
    ...(product.product_categories?.name ? { category: product.product_categories.name } : {}),
    brand: { "@type": "Brand", name: "Natural Intentions Soap" },
    offers: {
      "@type": "Offer",
      priceCurrency: "AUD",
      price: (product.price_cents / 100).toFixed(2),
      availability: available
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
      url: `${publicEnv.siteUrl}/products/${product.slug}`,
    },
    ...(count > 0
      ? {
          aggregateRating: {
            "@type": "AggregateRating",
            ratingValue: average.toFixed(1),
            reviewCount: count,
          },
        }
      : {}),
  };

  return (
    <>
      <JsonLd data={productJsonLd} />
      <Container className="pt-8">
        <nav className="flex items-center gap-1.5 text-sm text-muted" aria-label="Breadcrumb">
          <Link href="/shop" className="hover:text-sage-dark">Shop</Link>
          {product.product_categories && (
            <>
              <ChevronRight className="h-3.5 w-3.5" />
              <Link
                href={`/shop?category=${product.product_categories.slug}`}
                className="hover:text-sage-dark"
              >
                {product.product_categories.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5" />
          <span className="text-forest">{product.name}</span>
        </nav>
      </Container>

      <Container className="grid gap-10 py-10 lg:grid-cols-2 lg:gap-16">
        <ProductGallery images={galleryImages} name={product.name} />

        <div>
          {product.product_categories?.name && (
            <p className="text-xs font-medium uppercase tracking-[0.2em] text-sage-dark">
              {product.product_categories.name}
            </p>
          )}
          <h1 className="mt-2 text-balance text-3xl sm:text-4xl">{product.name}</h1>
          {count > 0 && (
            <a href="#reviews" className="mt-3 inline-flex items-center gap-2 text-sm text-muted hover:text-sage-dark">
              <Stars value={average} />
              <span>
                {average.toFixed(1)} · {count} {count === 1 ? "review" : "reviews"}
              </span>
            </a>
          )}
          {product.short_description && (
            <p className="mt-4 text-pretty leading-relaxed text-muted">
              {product.short_description}
            </p>
          )}

          <div className="mt-8">
            <ProductPurchase product={purchase} />
          </div>

          <div className="mt-4">
            <WishlistButton productId={product.id} variant="button" />
          </div>

          {/* Details */}
          <div className="mt-10 space-y-6 border-t border-line pt-8">
            {product.description && (
              <section>
                <h2 className="font-serif text-lg">Description</h2>
                <p className="mt-2 whitespace-pre-line leading-relaxed text-muted">
                  {product.description}
                </p>
              </section>
            )}
            {product.ingredients && (
              <section>
                <h2 className="flex items-center gap-2 font-serif text-lg">
                  <Leaf className="h-4 w-4 text-sage-dark" /> Ingredients
                </h2>
                <p className="mt-2 whitespace-pre-line leading-relaxed text-muted">
                  {product.ingredients}
                </p>
              </section>
            )}
            <section className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-muted">
              {product.weight_grams ? (
                <span className="inline-flex items-center gap-2">
                  <Scale className="h-4 w-4 text-sage-dark" /> {product.weight_grams}g
                </span>
              ) : null}
              {product.sku && <span>SKU: {product.sku}</span>}
            </section>
          </div>
        </div>
      </Container>

      {/* Reviews */}
      <section id="reviews" className="border-t border-line">
        <Container className="py-16">
          <div className="grid gap-10 lg:grid-cols-[1fr_1.4fr]">
            <div>
              <h2 className="text-2xl sm:text-3xl">Reviews</h2>
              {count > 0 ? (
                <div className="mt-3 flex items-center gap-3">
                  <span className="font-serif text-4xl text-forest">{average.toFixed(1)}</span>
                  <div>
                    <Stars value={average} />
                    <p className="text-sm text-muted">
                      {count} {count === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-2 text-sm text-muted">No reviews yet — be the first.</p>
              )}

              <div className="mt-8 rounded-2xl border border-line bg-surface p-5">
                <h3 className="font-serif text-lg">Write a review</h3>
                <div className="mt-3">
                  <ReviewForm
                    productId={product.id}
                    slug={product.slug}
                    loggedIn={Boolean(user)}
                  />
                </div>
              </div>
            </div>

            <div>
              {reviews.length === 0 ? (
                <p className="text-sm text-muted">Reviews from customers will appear here.</p>
              ) : (
                <ul className="space-y-5">
                  {reviews.map((r) => (
                    <li key={r.id} className="rounded-2xl border border-line bg-surface p-5">
                      <div className="flex items-center justify-between gap-3">
                        <Stars value={r.rating} />
                        {r.order_id && (
                          <span className="rounded-full bg-sage/15 px-2 py-0.5 text-[0.65rem] font-medium text-sage-dark">
                            Verified purchase
                          </span>
                        )}
                      </div>
                      {r.title && <p className="mt-2 font-medium text-forest">{r.title}</p>}
                      {r.body && <p className="mt-1 text-sm leading-relaxed text-muted">{r.body}</p>}
                      <p className="mt-2 text-xs text-muted">{formatDate(r.created_at)}</p>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-surface/50">
          <Container className="py-16">
            <SectionHeading eyebrow="You may also like" title="More to explore" />
            <div className="mt-10 grid grid-cols-2 gap-5 lg:grid-cols-4">
              {related.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          </Container>
        </section>
      )}

      <RecentlyViewed
        current={{
          id: product.id,
          name: product.name,
          slug: product.slug,
          priceCents: product.price_cents,
          imagePath: primaryImage(product.product_images)?.storage_path ?? null,
        }}
      />
    </>
  );
}
