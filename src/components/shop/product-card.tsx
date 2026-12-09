import Image from "next/image";
import Link from "next/link";
import { Badge } from "@/components/ui/badge";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { WishlistButton } from "@/components/wishlist/wishlist-button";
import { storageUrl, primaryImage } from "@/lib/images";
import { formatPrice, cn } from "@/lib/utils";
import { isInStock, type ProductListItem } from "@/lib/types";

export function ProductCard({ product }: { product: ProductListItem }) {
  const img = primaryImage(product.product_images);
  const url = storageUrl(img?.storage_path);
  const inStock = isInStock(product.stock_quantity, product.track_inventory);

  return (
    <article className="lift group relative flex flex-col overflow-hidden rounded-[1.25rem] border border-line bg-surface">
      <div className="relative m-2 aspect-[4/5] overflow-hidden rounded-[0.9rem] bg-cream-dark">
        {url ? (
          <Image
            src={url}
            alt={img?.alt_text || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className={cn(
              "object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]",
              !inStock && "opacity-70 saturate-50",
            )}
          />
        ) : (
          <ImagePlaceholder className="h-full w-full rounded-none border-0" />
        )}

        {!inStock && (
          <div className="absolute inset-x-0 bottom-0 flex justify-center pb-3">
            <span className="rounded-full bg-forest/85 px-3 py-1 text-[0.65rem] font-medium uppercase tracking-[0.18em] text-cream backdrop-blur-sm">
              Sold out
            </span>
          </div>
        )}

        <div className="absolute left-2.5 top-2.5 flex flex-col gap-1.5">
          {product.is_featured && <Badge variant="featured">Featured</Badge>}
        </div>
        <WishlistButton
          productId={product.id}
          className="absolute right-2.5 top-2.5 opacity-100 transition-opacity sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100"
        />
      </div>

      <div className="flex flex-1 flex-col px-4 pb-4 pt-1.5">
        {product.product_categories?.name && (
          <p className="text-[0.62rem] font-semibold uppercase tracking-[0.24em] text-sage-dark/80">
            {product.product_categories.name}
          </p>
        )}
        <h3 className="mt-1 font-serif text-[1.15rem] leading-snug text-forest transition-colors group-hover:text-sage-dark">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        {product.short_description && (
          <p className="mt-1 line-clamp-2 text-[0.82rem] leading-relaxed text-muted">
            {product.short_description}
          </p>
        )}
        <div className="mt-3 flex items-baseline justify-between border-t border-line/70 pt-3">
          <p className={cn("font-serif text-[1.05rem] text-forest", !inStock && "text-muted")}>
            {formatPrice(product.price_cents)}
          </p>
          {product.weight_grams ? (
            <p className="text-xs text-muted">{product.weight_grams}g</p>
          ) : null}
        </div>
      </div>
    </article>
  );
}
