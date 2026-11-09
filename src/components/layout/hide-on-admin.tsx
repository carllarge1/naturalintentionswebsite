"use client";

import { usePathname } from "next/navigation";

/** Hides marketing chrome (e.g. the footer) on the admin dashboard routes. */
export function HideOnAdmin({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  if (pathname.startsWith("/admin")) return null;
  return <>{children}</>;
}
