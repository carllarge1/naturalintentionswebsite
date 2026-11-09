import { Container } from "@/components/ui/container";

export default function ProductLoading() {
  return (
    <Container className="grid gap-10 py-10 lg:grid-cols-2 lg:gap-16">
      <div className="aspect-square w-full animate-pulse rounded-2xl bg-cream-dark" />
      <div className="space-y-4">
        <div className="h-3 w-24 animate-pulse rounded bg-cream-dark" />
        <div className="h-9 w-3/4 animate-pulse rounded bg-cream-dark" />
        <div className="h-4 w-full animate-pulse rounded bg-cream-dark" />
        <div className="h-4 w-5/6 animate-pulse rounded bg-cream-dark" />
        <div className="h-10 w-32 animate-pulse rounded bg-cream-dark" />
        <div className="h-12 w-56 animate-pulse rounded-full bg-cream-dark" />
      </div>
    </Container>
  );
}
