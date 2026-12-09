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
import { Reveal } from "@/components/motion/reveal";
import { Flourish, SprigBranch } from "@/components/brand/botanicals";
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
        <nav
          className="flex flex-wrap items-center gap-1.5 text-sm text-muted"
          aria-label="Breadcrumb"
        >
          <Link
            href="/shop"
            className="link-underline pb-0.5 transition-colors hover:text-sage-dark"
          >
            Shop
          </Link>
          {product.product_categories && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-sage-dark/50" />
              <Link
                href={`/shop?category=${product.product_categories.slug}`}
                className="link-underline pb-0.5 transition-colors hover:text-sage-dark"
              >
                {product.product_categories.name}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5 text-sage-dark/50" />
          <span className="font-medium text-forest">{product.name}</span>
        </nav>
      </Container>

      <Container className="grid gap-10 py-10 lg:grid-cols-2 lg:gap-16">
        <div className="lg:sticky lg:top-28 lg:self-start">
          <ProductGallery images={galleryImages} name={product.name} />
        </div>

        <div>
          {product.product_categories?.name && (
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
              {product.product_categories.name}
            </p>
          )}
          <h1 className="mt-3 text-balance text-3xl leading-[1.06] sm:text-[2.6rem]">
            {product.name}
          </h1>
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

          {/* Details — hairline-ruled sections */}
          <div className="mt-12 space-y-7">
            {product.description && (
              <section className="border-t border-line pt-6">
                <h2 className="font-serif text-lg text-forest">Description</h2>
                <p className="mt-2.5 whitespace-pre-line leading-relaxed text-muted">
                  {product.description}
                </p>
              </section>
            )}
            {product.ingredients && (
              <section className="border-t border-line pt-6">
                <h2 className="flex items-center gap-2 font-serif text-lg text-forest">
                  <Leaf className="h-4 w-4 text-sage-dark" /> Ingredients
                </h2>
                <p className="mt-2.5 whitespace-pre-line leading-relaxed text-muted">
                  {product.ingredients}
                </p>
              </section>
            )}
            <section className="flex flex-wrap gap-x-8 gap-y-2 border-t border-line pt-6 text-sm text-muted">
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
      <section id="reviews" className="relative overflow-hidden border-t border-line">
        <SprigBranch className="pointer-events-none absolute -right-8 -top-10 w-40 rotate-[24deg] text-sage/15" />
        <Container className="py-20">
          <div className="grid gap-12 lg:grid-cols-[1fr_1.4fr]">
            <Reveal>
              <Flourish className="mb-4" />
              <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
                From our customers
              </p>
              <h2 className="mt-3 text-[2rem] leading-[1.08] sm:text-[2.6rem]">
                Reviews
              </h2>
              {count > 0 ? (
                <div className="mt-6 flex items-end gap-4">
                  <span className="font-serif text-6xl leading-none text-forest">
                    {average.toFixed(1)}
                  </span>
                  <div className="pb-1">
                    <Stars value={average} />
                    <p className="mt-1 text-sm text-muted">
                      {count} {count === 1 ? "review" : "reviews"}
                    </p>
                  </div>
                </div>
              ) : (
                <p className="mt-3 text-sm text-muted">No reviews yet — be the first.</p>
              )}

              <div className="mt-8 rounded-[1.25rem] border border-line bg-surface p-6 shadow-[var(--shadow-soft)]">
                <h3 className="font-serif text-lg text-forest">Write a review</h3>
                <div className="mt-4">
                  <ReviewForm
                    productId={product.id}
                    slug={product.slug}
                    loggedIn={Boolean(user)}
                  />
                </div>
              </div>
            </Reveal>

            <div>
              {reviews.length === 0 ? (
                <Reveal>
                  <div className="flex min-h-44 items-center justify-center rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/60 p-10 text-center">
                    <p className="text-sm leading-relaxed text-muted">
                      Reviews from customers will appear here.
                    </p>
                  </div>
                </Reveal>
              ) : (
                <ul className="space-y-5">
                  {reviews.map((r, i) => (
                    <Reveal as="li" key={r.id} delay={Math.min(i, 4) * 80}>
                      <article className="rounded-[1.25rem] border border-line bg-surface p-6">
                        <div className="flex items-center justify-between gap-3 border-b border-line/70 pb-3">
                          <Stars value={r.rating} />
                          {r.order_id && (
                            <span className="rounded-full bg-sage/15 px-2.5 py-0.5 text-[0.65rem] font-medium uppercase tracking-[0.14em] text-sage-dark">
                              Verified purchase
                            </span>
                          )}
                        </div>
                        {r.title && (
                          <p className="mt-3 font-serif text-lg text-forest">{r.title}</p>
                        )}
                        {r.body && (
                          <p className="mt-1.5 text-sm leading-relaxed text-muted">{r.body}</p>
                        )}
                        <p className="mt-3 text-xs text-muted">{formatDate(r.created_at)}</p>
                      </article>
                    </Reveal>
                  ))}
                </ul>
              )}
            </div>
          </div>
        </Container>
      </section>

      {related.length > 0 && (
        <section className="border-t border-line bg-surface/50">
          <Container className="py-20">
            <Reveal>
              <SectionHeading
                flourish
                eyebrow="You may also like"
                title={
                  <>
                    More to <em>explore</em>
                  </>
                }
              />
            </Reveal>
            <div className="mt-12 grid grid-cols-2 gap-5 lg:grid-cols-4">
              {related.map((p, i) => (
                <Reveal key={p.id} delay={i * 90}>
                  <ProductCard product={p} />
                </Reveal>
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
