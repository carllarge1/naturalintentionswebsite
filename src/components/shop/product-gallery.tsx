"use client";

import { useState } from "react";
import Image from "next/image";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { cn } from "@/lib/utils";

export type GalleryImage = { url: string; alt: string };

export function ProductGallery({
  images,
  name,
}: {
  images: GalleryImage[];
  name: string;
}) {
  const [active, setActive] = useState(0);

  if (images.length === 0) {
    return (
      <ImagePlaceholder
        label={name}
        className="aspect-square w-full rounded-[1.25rem]"
      />
    );
  }

  return (
    <div className="space-y-3">
      {/* Main image — inset within a surface card */}
      <div className="overflow-hidden rounded-[1.25rem] border border-line bg-surface shadow-[var(--shadow-soft)]">
        <div className="relative m-2 aspect-square overflow-hidden rounded-[0.9rem] bg-cream-dark">
          <Image
            key={images[active].url}
            src={images[active].url}
            alt={images[active].alt}
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>
      </div>

      {images.length > 1 && (
        <div className="grid grid-cols-5 gap-2.5">
          {images.map((img, i) => (
            <button
              key={img.url}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`View image ${i + 1}`}
              aria-current={i === active}
              className={cn(
                "block overflow-hidden rounded-[0.9rem] border bg-surface transition-colors",
                i === active
                  ? "border-forest ring-1 ring-forest"
                  : "border-line hover:border-sage/60",
              )}
            >
              <span className="relative m-1 block aspect-square overflow-hidden rounded-[0.6rem] bg-cream-dark">
                <Image
                  src={img.url}
                  alt=""
                  fill
                  sizes="120px"
                  className="object-cover"
                />
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
