import { cn } from "@/lib/utils";

/**
 * Infinite scrolling strip of short phrases separated by ✦ — the editorial
 * "artisan brand" ribbon. Pure CSS animation (pauses for reduced motion).
 */
export function Marquee({
  items,
  className,
  tone = "dark",
}: {
  items: string[];
  className?: string;
  tone?: "dark" | "light";
}) {
  const row = (ariaHidden: boolean) => (
    <div
      aria-hidden={ariaHidden || undefined}
      className="flex shrink-0 items-center"
    >
      {items.map((item, i) => (
        <span key={i} className="flex items-center whitespace-nowrap">
          <span className="font-serif text-sm italic tracking-wide sm:text-base">
            {item}
          </span>
          <span className="mx-6 text-[0.6rem] opacity-60 sm:mx-10">✦</span>
        </span>
      ))}
    </div>
  );

  return (
    <div
      className={cn(
        "overflow-hidden border-y py-3.5",
        tone === "dark"
          ? "border-forest/10 bg-forest text-cream"
          : "border-line bg-cream-dark/60 text-forest",
        className,
      )}
    >
      <div className="marquee-track flex w-max">
        {row(false)}
        {row(true)}
      </div>
    </div>
  );
}
