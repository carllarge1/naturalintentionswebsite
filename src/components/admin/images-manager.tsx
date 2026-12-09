"use client";

import { useRef, useState } from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { Upload, Trash2, Star, Loader2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { storageUrl } from "@/lib/images";
import {
  addProductImageAction,
  deleteProductImageAction,
  setPrimaryImageAction,
} from "@/lib/actions/admin-products";
import type { ProductImage } from "@/lib/types";

export function ImagesManager({
  productId,
  images,
}: {
  productId: string;
  images: ProductImage[];
}) {
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onFiles(files: FileList | null) {
    if (!files || files.length === 0) return;
    setUploading(true);
    setError(null);
    const supabase = createClient();

    for (const file of Array.from(files)) {
      if (file.size > 5 * 1024 * 1024) {
        setError(`"${file.name}" is larger than 5 MB.`);
        continue;
      }
      const ext = file.name.split(".").pop()?.toLowerCase() ?? "jpg";
      const path = `${productId}/${crypto.randomUUID()}.${ext}`;
      const { error: upErr } = await supabase.storage
        .from("product-images")
        .upload(path, file, { contentType: file.type, upsert: false });
      if (upErr) {
        setError(upErr.message);
        continue;
      }
      const fd = new FormData();
      fd.set("product_id", productId);
      fd.set("storage_path", path);
      fd.set("alt_text", file.name.replace(/\.[^.]+$/, ""));
      await addProductImageAction(fd);
    }

    if (inputRef.current) inputRef.current.value = "";
    setUploading(false);
    router.refresh();
  }

  const sorted = [...images].sort(
    (a, b) => Number(b.is_primary) - Number(a.is_primary) || a.position - b.position,
  );

  return (
    <div>
      {error && <p className="mb-3 text-sm text-brown">{error}</p>}

      {sorted.length > 0 && (
        <div className="mb-4 grid grid-cols-3 gap-3 sm:grid-cols-4">
          {sorted.map((img) => {
            const url = storageUrl(img.storage_path);
            return (
              <div key={img.id} className="group relative aspect-square overflow-hidden rounded-xl border border-line bg-cream-dark">
                {url && <Image src={url} alt={img.alt_text ?? ""} fill sizes="120px" className="object-cover" />}
                {img.is_primary && (
                  <span className="absolute left-1.5 top-1.5 rounded-full bg-sage-dark px-2 py-0.5 text-[0.6rem] font-medium text-cream">
                    Primary
                  </span>
                )}
                <div className="absolute inset-x-0 bottom-0 flex justify-end gap-1 bg-gradient-to-t from-black/50 to-transparent p-1.5 opacity-0 transition-opacity group-hover:opacity-100">
                  {!img.is_primary && (
                    <form action={setPrimaryImageAction}>
                      <input type="hidden" name="image_id" value={img.id} />
                      <input type="hidden" name="product_id" value={productId} />
                      <button type="submit" aria-label="Set as primary" className="rounded-full bg-white/90 p-1.5 text-forest hover:bg-white">
                        <Star className="h-3.5 w-3.5" />
                      </button>
                    </form>
                  )}
                  <form action={deleteProductImageAction}>
                    <input type="hidden" name="image_id" value={img.id} />
                    <input type="hidden" name="product_id" value={productId} />
                    <button type="submit" aria-label="Delete image" className="rounded-full bg-white/90 p-1.5 text-brown hover:bg-white">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </form>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp,image/avif"
        multiple
        className="hidden"
        onChange={(e) => onFiles(e.target.files)}
      />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="flex w-full items-center justify-center gap-2 rounded-[1.25rem] border border-dashed border-beige-dark bg-cream-dark/20 px-4 py-7 text-sm font-medium text-sage-dark transition-colors duration-300 hover:border-sage-dark/50 hover:bg-sage/10 disabled:opacity-60"
      >
        {uploading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Uploading…
          </>
        ) : (
          <>
            <Upload className="h-4 w-4" /> Upload images (JPG, PNG, WebP · max 5 MB)
          </>
        )}
      </button>
    </div>
  );
}
