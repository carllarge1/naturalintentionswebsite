import { cn } from "@/lib/utils";

/**
 * Hand-drawn-style botanical line art, used as low-opacity decorative accents.
 * All strokes use currentColor — set the colour/opacity with text utilities,
 * e.g. <SprigBranch className="w-40 text-sage/30" />. Always aria-hidden.
 */

export function SprigBranch({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 160 200"
      fill="none"
      aria-hidden="true"
      className={cn("h-auto", className)}
    >
      <path
        d="M80 196C76 150 74 96 86 44C90 28 96 14 104 4"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* leaf pairs along the stem */}
      <path d="M82 160c-18-2-32-12-38-30 18-2 32 8 38 30Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M82 158c14-6 22-18 22-36-16 4-24 16-22 36Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M80 118c-16-2-28-11-33-27 16-1 28 8 33 27Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M81 114c12-6 19-16 19-32-14 4-21 15-19 32Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M85 78c-13-2-23-9-27-22 13-1 23 7 27 22Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M87 74c10-5 15-13 15-26-11 3-17 12-15 26Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M94 40c-9-2-16-7-19-16 10-1 17 5 19 16Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
    </svg>
  );
}

export function WavyStem({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 320 60"
      fill="none"
      aria-hidden="true"
      className={cn("h-auto", className)}
    >
      <path
        d="M4 38c32-26 58-26 86-6s58 22 88-2 60-26 94-4c16 10 30 14 44 12"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path d="M86 32c-4-10-2-18 6-26 6 10 4 19-6 26Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M178 30c-4-10-2-18 6-26 6 10 4 19-6 26Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
      <path d="M272 34c-4-10-2-18 6-26 6 10 4 19-6 26Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
    </svg>
  );
}

export function LeafCluster({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 120 120"
      fill="none"
      aria-hidden="true"
      className={cn("h-auto", className)}
    >
      <path d="M60 112C58 84 58 56 64 28" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
      <path d="M62 74C42 72 28 60 22 38c22-2 38 10 40 36Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M63 70c18-8 27-22 26-44-20 6-30 20-26 44Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <circle cx="65" cy="16" r="6" stroke="currentColor" strokeWidth="1.8" />
    </svg>
  );
}

/** Small ✦-with-rule flourish, for section openers. */
export function Flourish({ className }: { className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn("inline-flex items-center gap-3 text-sage-dark", className)}
    >
      <span className="h-px w-8 bg-current opacity-40" />
      <svg viewBox="0 0 16 16" className="h-3 w-3" fill="currentColor" aria-hidden="true">
        <path d="M8 0c.6 3.6 2.2 5.8 8 8-5.8 2.2-7.4 4.4-8 8-.6-3.6-2.2-5.8-8-8 5.8-2.2 7.4-4.4 8-8Z" />
      </svg>
      <span className="h-px w-8 bg-current opacity-40" />
    </span>
  );
}
