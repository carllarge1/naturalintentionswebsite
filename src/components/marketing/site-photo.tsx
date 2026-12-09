import Image from "next/image";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { storageUrl } from "@/lib/images";
import { cn } from "@/lib/utils";
import type { SiteImageRecord } from "@/lib/site-images";

/**
 * A dashboard-managed marketing photo. Renders the uploaded image when the
 * slot is filled (Admin → Site photos), otherwise the branded placeholder.
 * Shape/aspect come from className (e.g. "aspect-[4/5] rounded-t-[11rem]").
 */
export function SitePhoto({
  image,
  label,
  className,
  imgClassName,
  sizes = "(max-width: 1024px) 100vw, 50vw",
  priority = false,
}: {
  image: SiteImageRecord | null | undefined;
  /** Placeholder caption + alt-text fallback */
  label: string;
  className?: string;
  imgClassName?: string;
  sizes?: string;
  priority?: boolean;
}) {
  const url = storageUrl(image?.storage_path);

  if (!url) {
    return <ImagePlaceholder label={label} className={className} />;
  }

  return (
    <div className={cn("relative overflow-hidden rounded-2xl", className)}>
      <Image
        src={url}
        alt={image?.alt_text || label}
        fill
        sizes={sizes}
        priority={priority}
        className={cn("object-cover", imgClassName)}
      />
    </div>
  );
}
