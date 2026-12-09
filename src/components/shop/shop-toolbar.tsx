"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { ChevronDown, Search, X } from "lucide-react";
import { SORT_OPTIONS, type Category } from "@/lib/types";
import { cn } from "@/lib/utils";

export function ShopToolbar({ categories }: { categories: Category[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [isPending, startTransition] = useTransition();
  const [term, setTerm] = useState(params.get("q") ?? "");

  const activeCategory = params.get("category") ?? "";
  const activeSort = params.get("sort") ?? "featured";

  function update(next: Record<string, string | null>) {
    const sp = new URLSearchParams(params.toString());
    for (const [key, value] of Object.entries(next)) {
      if (value === null || value === "") sp.delete(key);
      else sp.set(key, value);
    }
    sp.delete("page"); // reset pagination on any filter change
    startTransition(() => router.push(`/shop?${sp.toString()}`));
  }

  return (
    <div className={cn("space-y-5 transition-opacity", isPending && "opacity-70")}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          update({ q: term.trim() || null });
        }}
        className="relative max-w-md"
      >
        <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-sage-dark/70" />
        <input
          type="search"
          value={term}
          onChange={(e) => setTerm(e.target.value)}
          placeholder="Search products…"
          className="h-11 w-full rounded-full border border-line bg-surface pl-11 pr-11 text-sm text-ink shadow-[var(--shadow-soft)] transition-colors placeholder:text-muted/70 hover:border-sage/60 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
        />
        {term && (
          <button
            type="button"
            aria-label="Clear search"
            onClick={() => {
              setTerm("");
              update({ q: null });
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 rounded-full p-1 text-muted transition-colors hover:text-forest"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </form>

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex flex-wrap gap-2">
          <Chip active={!activeCategory} onClick={() => update({ category: null })}>
            All
          </Chip>
          {categories.map((c) => (
            <Chip
              key={c.id}
              active={activeCategory === c.slug}
              onClick={() => update({ category: c.slug })}
            >
              {c.name}
            </Chip>
          ))}
        </div>

        <label className="flex items-center gap-2.5 text-sm text-muted">
          <span className="whitespace-nowrap text-[0.68rem] font-semibold uppercase tracking-[0.24em] text-sage-dark">
            Sort
          </span>
          <span className="relative inline-flex">
            <select
              value={activeSort}
              onChange={(e) => update({ sort: e.target.value })}
              className="h-10 appearance-none rounded-full border border-line bg-surface pl-4 pr-9 text-sm text-forest transition-colors hover:border-sage/60 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
            >
              {SORT_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
            <ChevronDown
              aria-hidden="true"
              className="pointer-events-none absolute right-3.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-sage-dark"
            />
          </span>
        </label>
      </div>
    </div>
  );
}

function Chip({
  active,
  onClick,
  children,
}: {
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "rounded-full border px-4 py-1.5 text-sm font-medium transition-all duration-300",
        active
          ? "border-forest bg-forest text-cream shadow-[var(--shadow-soft)]"
          : "border-line bg-surface text-forest/75 hover:border-sage/60 hover:text-forest",
      )}
    >
      {children}
    </button>
  );
}
