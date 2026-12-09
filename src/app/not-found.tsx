import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { LogoMark } from "@/components/brand/logo";
import { Flourish, WavyStem } from "@/components/brand/botanicals";
import { cn } from "@/lib/utils";

export default function NotFound() {
  return (
    <div className="relative overflow-hidden">
      <WavyStem className="pointer-events-none absolute -left-10 bottom-8 hidden w-72 text-sage/15 lg:block" />
      <Container className="relative flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
        <div className="animate-fade-up flex flex-col items-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-sage/10 ring-1 ring-sage/15">
            <LogoMark className="h-9 w-9" />
          </span>
          <Flourish className="mt-7" />
          <p className="mt-4 text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
            404
          </p>
          <h1 className="mt-3 max-w-xl text-balance text-[2.6rem] leading-[1.04] sm:text-6xl">
            This page has <em>wandered</em> off
          </h1>
          <p className="mt-5 max-w-md text-pretty text-lg leading-relaxed text-muted">
            The page you&apos;re looking for doesn&apos;t exist or has moved. Let&apos;s
            get you back on track.
          </p>
          <div className="mt-9 flex flex-wrap justify-center gap-4">
            <Link href="/" className={cn(buttonVariants())}>
              Back to home
            </Link>
            <Link href="/shop" className={cn(buttonVariants({ variant: "outline" }))}>
              Browse the shop
            </Link>
          </div>
        </div>
      </Container>
    </div>
  );
}
