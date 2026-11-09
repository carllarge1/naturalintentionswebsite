import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

export function Pagination({
  currentPage,
  totalPages,
  params,
}: {
  currentPage: number;
  totalPages: number;
  params: Record<string, string | undefined>;
}) {
  if (totalPages <= 1) return null;

  const href = (page: number) => {
    const sp = new URLSearchParams();
    for (const [k, v] of Object.entries(params)) {
      if (v && k !== "page") sp.set(k, v);
    }
    if (page > 1) sp.set("page", String(page));
    const qs = sp.toString();
    return `/shop${qs ? `?${qs}` : ""}`;
  };

  const pages = Array.from({ length: totalPages }, (_, i) => i + 1).filter(
    (p) =>
      p === 1 ||
      p === totalPages ||
      Math.abs(p - currentPage) <= 1,
  );

  return (
    <nav
      className="mt-12 flex items-center justify-center gap-1.5"
      aria-label="Pagination"
    >
      {currentPage > 1 && (
        <Link
          href={href(currentPage - 1)}
          className="flex h-10 items-center gap-1 rounded-full border border-line bg-surface px-3 text-sm text-forest hover:border-sage/50"
        >
          <ChevronLeft className="h-4 w-4" /> Prev
        </Link>
      )}

      {pages.map((p, i) => {
        const prev = pages[i - 1];
        const gap = prev && p - prev > 1;
        return (
          <span key={p} className="flex items-center gap-1.5">
            {gap && <span className="px-1 text-muted">…</span>}
            <Link
              href={href(p)}
              aria-current={p === currentPage ? "page" : undefined}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full border text-sm transition-colors",
                p === currentPage
                  ? "border-sage-dark bg-sage-dark text-cream"
                  : "border-line bg-surface text-forest hover:border-sage/50",
              )}
            >
              {p}
            </Link>
          </span>
        );
      })}

      {currentPage < totalPages && (
        <Link
          href={href(currentPage + 1)}
          className="flex h-10 items-center gap-1 rounded-full border border-line bg-surface px-3 text-sm text-forest hover:border-sage/50"
        >
          Next <ChevronRight className="h-4 w-4" />
        </Link>
      )}
    </nav>
  );
}
