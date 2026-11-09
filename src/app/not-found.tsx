import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sage/10 ring-1 ring-sage/15">
        <LogoMark className="h-9 w-9" />
      </span>
      <p className="mt-6 text-sm font-semibold uppercase tracking-[0.28em] text-sage-dark">
        404
      </p>
      <h1 className="mt-2 text-balance text-4xl">This page has wandered off</h1>
      <p className="mt-3 max-w-md text-muted">
        The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s
        get you back on track.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link href="/" className={cn(buttonVariants())}>
          Back to home
        </Link>
        <Link href="/shop" className={cn(buttonVariants({ variant: "outline" }))}>
          Browse the shop
        </Link>
      </div>
    </Container>
  );
}
