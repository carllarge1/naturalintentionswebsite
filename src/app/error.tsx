"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Flourish } from "@/components/brand/botanicals";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <Container className="flex min-h-[60vh] flex-col items-center justify-center py-20 text-center">
      <div className="animate-fade-up flex flex-col items-center">
        <Flourish className="mb-5" />
        <h1 className="text-balance text-[2.2rem] leading-[1.08] sm:text-[2.6rem]">
          Something went <em>wrong</em>
        </h1>
        <p className="mt-4 max-w-md text-pretty leading-relaxed text-muted">
          We hit an unexpected error. Please try again — if it keeps happening, let
          us know at naturalintentions82@gmail.com.
        </p>
        <Button onClick={reset} size="lg" className="mt-8">
          Try again
        </Button>
      </div>
    </Container>
  );
}
