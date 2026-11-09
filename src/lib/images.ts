import { publicEnv } from "@/lib/env";
import type { ProductImage } from "@/lib/types";

const BUCKET = "product-images";

/**
 * Build the public URL for an image stored in Supabase Storage.
 * Returns null if storage isn't configured or no path is given, so callers can
 * fall back to a placeholder.
 */
export function storageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (path.startsWith("http://") || path.startsWith("https://")) return path;
  if (!publicEnv.supabaseUrl) return null;
  return `${publicEnv.supabaseUrl}/storage/v1/object/public/${BUCKET}/${path}`;
}

/** Pick the primary image (or first) from a product's images. */
export function primaryImage<
  T extends Pick<ProductImage, "storage_path" | "is_primary" | "position">,
>(images: T[] | null | undefined): T | null {
  if (!images || images.length === 0) return null;
  const sorted = [...images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.position - b.position,
  );
  return sorted[0];
}
