"use client";

import { useEffect, useState } from "react";

/**
 * Renders the current year on the client. Avoids calling `new Date()` during
 * static prerender (disallowed under Next 16 Cache Components) while keeping the
 * copyright year accurate for visitors.
 */
export function CurrentYear({ fallback }: { fallback: number }) {
  const [year, setYear] = useState(fallback);
  useEffect(() => setYear(new Date().getFullYear()), []);
  return <>{year}</>;
}
