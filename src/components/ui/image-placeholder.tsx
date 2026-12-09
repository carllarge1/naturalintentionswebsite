import { LogoMark } from "@/components/brand/logo";
import { LeafCluster } from "@/components/brand/botanicals";
import { cn } from "@/lib/utils";

/**
 * Elegant stand-in for photography that hasn't been uploaded yet — a soft
 * botanical panel that looks intentional rather than broken. Pass shape via
 * className (e.g. rounded-t-[10rem] for the signature arch).
 */
export function ImagePlaceholder({
  label,
  className,
}: {
  label?: string;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "relative flex items-center justify-center overflow-hidden rounded-2xl border border-line bg-cream-dark",
        className,
      )}
      aria-hidden="true"
    >
      {/* layered botanical washes */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(75% 65% at 22% 18%, rgba(181,194,166,0.45), transparent 62%), radial-gradient(65% 60% at 85% 88%, rgba(214,199,172,0.6), transparent 58%), radial-gradient(40% 40% at 70% 30%, rgba(134,152,115,0.18), transparent 55%)",
        }}
      />
      {/* faint line-art foliage */}
      <LeafCluster className="absolute -bottom-4 -left-4 w-28 rotate-12 text-sage/25" />
      <LeafCluster className="absolute -right-5 -top-6 w-24 -rotate-[130deg] text-brown/15" />
      {/* inner hairline */}
      <div className="absolute inset-3 rounded-[inherit] border border-forest/8" />

      <div className="relative flex flex-col items-center gap-2.5 px-4 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream/80 ring-1 ring-sage/25 backdrop-blur-sm">
          <LogoMark className="h-7 w-7 text-sage-dark/75" />
        </span>
        {label && (
          <span className="text-[0.62rem] font-medium uppercase tracking-[0.24em] text-sage-dark/70">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
