import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

/**
 * Elegant stand-in for photography that hasn't been uploaded yet. Looks
 * intentional (a soft botanical panel) rather than broken. Replaced
 * automatically once real product/story images exist.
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
      {/* layered botanical glows */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(70% 60% at 25% 20%, rgba(167,183,154,0.35), transparent 60%), radial-gradient(60% 55% at 85% 85%, rgba(216,201,176,0.5), transparent 55%)",
        }}
      />
      {/* fine diagonal weave */}
      <div
        className="absolute inset-0 opacity-[0.06]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(45deg, var(--color-forest) 0 1px, transparent 1px 10px)",
        }}
      />
      <div className="relative flex flex-col items-center gap-2.5 text-center">
        <span className="flex h-12 w-12 items-center justify-center rounded-full bg-cream/70 ring-1 ring-sage/20 backdrop-blur-sm">
          <LogoMark className="h-7 w-7 text-sage-dark/70" />
        </span>
        {label && (
          <span className="px-6 text-[0.65rem] font-medium uppercase tracking-[0.22em] text-sage-dark/70">
            {label}
          </span>
        )}
      </div>
    </div>
  );
}
