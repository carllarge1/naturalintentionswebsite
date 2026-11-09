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
    <article className="lift group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="relative aspect-square overflow-hidden bg-cream-dark">
        {url ? (
          <Image
            src={url}
            alt={img?.alt_text || product.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        ) : (
          <ImagePlaceholder className="h-full w-full rounded-none border-0" />
        )}

        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {product.is_featured && <Badge variant="featured">Featured</Badge>}
          {!inStock && <Badge variant="outline">Sold out</Badge>}
        </div>
        <WishlistButton productId={product.id} className="absolute right-3 top-3" />
      </div>

      <div className="flex flex-1 flex-col p-4">
        {product.product_categories?.name && (
          <p className="text-[0.68rem] font-medium uppercase tracking-[0.18em] text-sage-dark/80">
            {product.product_categories.name}
          </p>
        )}
        <h3 className="mt-1 font-serif text-lg leading-snug text-forest">
          <Link href={`/products/${product.slug}`} className="after:absolute after:inset-0">
            {product.name}
          </Link>
        </h3>
        {product.short_description && (
          <p className="mt-1 line-clamp-2 text-sm text-muted">
            {product.short_description}
          </p>
        )}
        <div className="mt-3 flex items-end justify-between">
          <p className={cn("font-medium text-forest", !inStock && "text-muted")}>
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
