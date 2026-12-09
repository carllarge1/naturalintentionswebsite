import { Container } from "@/components/ui/container";

export default function ProductLoading() {
  return (
    <>
      {/* Breadcrumb */}
      <Container className="pt-8">
        <div className="h-4 w-56 animate-pulse rounded bg-cream-dark" />
      </Container>

      <Container className="grid gap-10 py-10 lg:grid-cols-2 lg:gap-16">
        {/* Gallery — inset-image card + thumbs */}
        <div>
          <div className="overflow-hidden rounded-[1.25rem] border border-line bg-surface">
            <div className="m-2 aspect-square animate-pulse rounded-[0.9rem] bg-cream-dark" />
          </div>
          <div className="mt-3 grid grid-cols-5 gap-2.5">
            {Array.from({ length: 4 }).map((_, i) => (
              <div
                key={i}
                className="overflow-hidden rounded-[0.9rem] border border-line bg-surface"
              >
                <div className="m-1 aspect-square animate-pulse rounded-[0.6rem] bg-cream-dark" />
              </div>
            ))}
          </div>
        </div>

        {/* Purchase panel */}
        <div className="space-y-4">
          <div className="h-3 w-24 animate-pulse rounded bg-cream-dark" />
          <div className="h-9 w-3/4 animate-pulse rounded bg-cream-dark" />
          <div className="h-4 w-full animate-pulse rounded bg-cream-dark" />
          <div className="h-4 w-5/6 animate-pulse rounded bg-cream-dark" />
          <div className="h-10 w-32 animate-pulse rounded bg-cream-dark" />
          <div className="flex gap-2">
            <div className="h-10 w-20 animate-pulse rounded-full bg-cream-dark" />
            <div className="h-10 w-20 animate-pulse rounded-full bg-cream-dark" />
            <div className="h-10 w-20 animate-pulse rounded-full bg-cream-dark" />
          </div>
          <div className="h-11 w-36 animate-pulse rounded-full bg-cream-dark" />
          <div className="h-12 w-full max-w-56 animate-pulse rounded-full bg-cream-dark" />
        </div>
      </Container>
    </>
  );
}
