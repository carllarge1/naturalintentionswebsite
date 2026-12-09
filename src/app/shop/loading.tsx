import { Container } from "@/components/ui/container";

export default function ShopLoading() {
  return (
    <Container className="py-12">
      {/* Search pill */}
      <div className="h-11 w-full max-w-md animate-pulse rounded-full border border-line bg-cream-dark" />

      {/* Category chips + sort */}
      <div className="mt-5 flex flex-wrap items-center gap-2">
        {Array.from({ length: 5 }).map((_, i) => (
          <div
            key={i}
            className="h-9 w-24 animate-pulse rounded-full border border-line bg-cream-dark"
          />
        ))}
      </div>

      {/* Result-count line */}
      <div className="mt-10 flex items-center gap-4">
        <div className="h-4 w-40 animate-pulse rounded bg-cream-dark" />
        <div className="h-px flex-1 bg-line" aria-hidden="true" />
      </div>

      {/* Product grid — mirrors the inset-image card shape */}
      <div className="mt-6 grid grid-cols-2 gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div
            key={i}
            className="overflow-hidden rounded-[1.25rem] border border-line bg-surface"
          >
            <div className="m-2 aspect-[4/5] animate-pulse rounded-[0.9rem] bg-cream-dark" />
            <div className="space-y-2 px-4 pb-4 pt-1.5">
              <div className="h-3 w-16 animate-pulse rounded bg-cream-dark" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-cream-dark" />
              <div className="mt-3 h-4 w-1/3 animate-pulse rounded bg-cream-dark" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
