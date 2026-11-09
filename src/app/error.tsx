"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";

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
      <h1 className="text-balance text-3xl sm:text-4xl">Something went wrong</h1>
      <p className="mt-3 max-w-md text-muted">
        We hit an unexpected error. Please try again — if it keeps happening, let
        us know at naturalintentions82@gmail.com.
      </p>
      <Button onClick={reset} size="lg" className="mt-8">
        Try again
      </Button>
    </Container>
  );
}
