import { Container } from "@/components/ui/container";

export default function ShopLoading() {
  return (
    <Container className="py-12">
      <div className="h-10 w-40 animate-pulse rounded-full bg-cream-dark" />
      <div className="mt-5 flex gap-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-9 w-24 animate-pulse rounded-full bg-cream-dark" />
        ))}
      </div>
      <div className="mt-8 grid grid-cols-2 gap-5 lg:grid-cols-3 xl:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="overflow-hidden rounded-2xl border border-line bg-surface">
            <div className="aspect-square animate-pulse bg-cream-dark" />
            <div className="space-y-2 p-4">
              <div className="h-3 w-16 animate-pulse rounded bg-cream-dark" />
              <div className="h-4 w-3/4 animate-pulse rounded bg-cream-dark" />
              <div className="h-4 w-1/3 animate-pulse rounded bg-cream-dark" />
            </div>
          </div>
        ))}
      </div>
    </Container>
  );
}
