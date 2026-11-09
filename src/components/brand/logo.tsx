import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Brand mark: a refined, symmetric botanical sprig — a central stem with three
 * tapering leaf pairs and a seed bud, drawn with layered depth. Scales cleanly
 * from a 20px favicon to a hero. Gina can swap this SVG for a final logo later.
 */
export function LogoMark({ className }: { className?: string }) {
  const leaf = "M0 0C5.2 -0.6 9.4 -4.8 10.4 -12.6C4.2 -11.8 -0.6 -5.6 0 0Z";
  const pairs = [
    { y: 34, s: 1, o: 0.95 },
    { y: 25.5, s: 0.82, o: 0.78 },
    { y: 18, s: 0.64, o: 0.6 },
  ];

  return (
    <svg
      viewBox="0 0 48 48"
      fill="none"
      aria-hidden="true"
      className={cn("h-9 w-9 text-sage-dark", className)}
    >
      {/* Stem */}
      <path
        d="M24 44C24 38 23.8 30 24 16.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      {/* Leaf pairs */}
      {pairs.map(({ y, s, o }) => (
        <g key={y} fillOpacity={o}>
          <path
            d={leaf}
            fill="currentColor"
            transform={`translate(24 ${y}) rotate(20) scale(${s})`}
          />
          <path
            d={leaf}
            fill="currentColor"
            transform={`translate(24 ${y}) scale(-1 1) rotate(20) scale(${s})`}
          />
          {/* midrib highlights */}
          <path
            d="M0 0L9 -11"
            stroke="var(--color-cream)"
            strokeOpacity="0.5"
            strokeWidth="0.8"
            strokeLinecap="round"
            transform={`translate(24 ${y}) rotate(20) scale(${s})`}
          />
          <path
            d="M0 0L9 -11"
            stroke="var(--color-cream)"
            strokeOpacity="0.5"
            strokeWidth="0.8"
            strokeLinecap="round"
            transform={`translate(24 ${y}) scale(-1 1) rotate(20) scale(${s})`}
          />
        </g>
      ))}
      {/* Seed bud */}
      <path
        d="M24 5.5C27.6 8 28.4 12 24 16C19.6 12 20.4 8 24 5.5Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Logo({
  className,
  showText = true,
}: {
  className?: string;
  showText?: boolean;
}) {
  return (
    <Link
      href="/"
      className={cn("group inline-flex items-center gap-2.5", className)}
      aria-label="Natural Intentions Soap — home"
    >
      <span className="flex h-11 w-11 items-center justify-center rounded-full bg-sage/10 ring-1 ring-sage/15 transition-colors duration-300 group-hover:bg-sage/15">
        <LogoMark className="h-7 w-7 transition-transform duration-500 ease-out group-hover:-rotate-6" />
      </span>
      {showText && (
        <span className="flex flex-col leading-none">
          <span className="font-serif text-[1.15rem] font-semibold tracking-tight text-forest">
            Natural Intentions
          </span>
          <span className="mt-0.5 text-[0.6rem] font-medium uppercase tracking-[0.3em] text-sage-dark">
            Soap · Est. 2009
          </span>
        </span>
      )}
    </Link>
  );
}
