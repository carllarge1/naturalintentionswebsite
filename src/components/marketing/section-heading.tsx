import { cn } from "@/lib/utils";
import { Flourish } from "@/components/brand/botanicals";

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "center",
  tone = "light",
  flourish = false,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  description?: React.ReactNode;
  align?: "center" | "left";
  /** "dark" inverts colours for forest sections */
  tone?: "light" | "dark";
  /** show the ✦ flourish above the eyebrow */
  flourish?: boolean;
  className?: string;
}) {
  const dark = tone === "dark";
  return (
    <div
      className={cn(
        "max-w-2xl",
        align === "center" ? "mx-auto text-center" : "text-left",
        className,
      )}
    >
      {flourish && (
        <div className={cn("mb-4", align === "center" ? "" : "-ml-1")}>
          <Flourish className={dark ? "text-sage-light" : undefined} />
        </div>
      )}
      {eyebrow && (
        <p
          className={cn(
            "mb-3 text-[0.68rem] font-semibold uppercase tracking-[0.32em]",
            dark ? "text-sage-light" : "text-sage-dark",
          )}
        >
          {eyebrow}
        </p>
      )}
      <h2
        className={cn(
          "text-balance text-[2rem] leading-[1.08] sm:text-[2.6rem]",
          dark && "text-cream",
        )}
      >
        {title}
      </h2>
      {description && (
        <p
          className={cn(
            "mt-4 text-pretty text-base leading-relaxed",
            dark ? "text-cream/70" : "text-muted",
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}
