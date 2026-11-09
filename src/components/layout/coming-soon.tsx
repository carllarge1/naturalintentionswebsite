import Link from "next/link";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Placeholder body for routes whose full feature lands in a later phase. */
export function ComingSoon({ note }: { note: string }) {
  return (
    <Container className="py-16">
      <div className="mx-auto max-w-xl rounded-2xl border border-dashed border-line bg-surface/70 p-10 text-center">
        <p className="text-muted">{note}</p>
        <Link
          href="/"
          className={cn(buttonVariants({ variant: "secondary" }), "mt-6")}
        >
          Back to home
        </Link>
      </div>
    </Container>
  );
}
