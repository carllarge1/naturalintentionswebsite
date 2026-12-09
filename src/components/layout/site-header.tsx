"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, X, ShoppingBag, LayoutDashboard } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { AccountMenu } from "@/components/layout/account-menu";
import { useCart } from "@/components/cart/cart-provider";
import { createClient } from "@/lib/supabase/client";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/shop", label: "Shop" },
  { href: "/subscriptions", label: "Subscriptions" },
  { href: "/about", label: "Our Story" },
  { href: "/contact", label: "Contact" },
];

export function SiteHeader() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const pathname = usePathname();
  const { count, hydrated } = useCart();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Show the Dashboard link only for the signed-in owner (admin role + email).
  useEffect(() => {
    if (!publicEnv.supabaseUrl || !publicEnv.supabaseAnonKey) return;
    const supabase = createClient();
    let active = true;

    const check = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        if (active) setIsAdmin(false);
        return;
      }
      const { data } = await supabase
        .from("user_roles")
        .select("role")
        .eq("user_id", user.id)
        .maybeSingle();
      const ok =
        data?.role === "admin" &&
        (user.email ?? "").toLowerCase() ===
          publicEnv.businessEmail.toLowerCase();
      if (active) setIsAdmin(ok);
    };

    check();
    const { data: sub } = supabase.auth.onAuthStateChange(() => check());
    return () => {
      active = false;
      sub.subscription.unsubscribe();
    };
  }, []);

  // The admin dashboard has its own chrome.
  if (pathname.startsWith("/admin")) return null;

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b bg-cream/80 backdrop-blur-md transition-shadow duration-300",
        scrolled
          ? "border-line/70 shadow-[0_4px_20px_-12px_rgba(54,64,46,0.5)]"
          : "border-transparent",
      )}
    >
      <div className="bg-forest text-center text-cream/90">
        <p className="py-2 text-[0.6rem] font-medium uppercase tracking-[0.32em]">
          Handmade in Australia · Est. 2009
        </p>
      </div>

      <nav className="mx-auto flex max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
        <Logo />

        <ul className="hidden items-center gap-8 md:flex">
          {NAV.map((item) => {
            const active =
              pathname === item.href || pathname.startsWith(item.href + "/");
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className={cn(
                    "link-underline pb-1 text-sm font-medium text-forest/75 transition-colors hover:text-forest",
                    active && "text-forest [background-size:100%_1.5px]",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
          {isAdmin && (
            <li>
              <Link
                href="/admin"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-brown transition-colors hover:text-sage-dark"
              >
                <LayoutDashboard className="h-4 w-4" />
                Dashboard
              </Link>
            </li>
          )}
        </ul>

        <div className="flex items-center gap-1.5">
          <AccountMenu />
          <Link
            href="/cart"
            aria-label={`Shopping cart${hydrated && count ? `, ${count} items` : ""}`}
            className="relative rounded-full p-2.5 text-forest/80 transition-colors hover:bg-sage/10 hover:text-sage-dark"
          >
            <ShoppingBag className="h-5 w-5" />
            {hydrated && count > 0 && (
              <span className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-sage-dark px-1 text-[0.6rem] font-semibold text-cream">
                {count}
              </span>
            )}
          </Link>
          <button
            type="button"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
            className="rounded-full p-2.5 text-forest/80 transition-colors hover:bg-sage/10 md:hidden"
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-line/70 bg-cream md:hidden">
          <ul className="mx-auto flex max-w-6xl flex-col gap-1 px-4 py-3 sm:px-6">
            {NAV.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => setOpen(false)}
                  className="block rounded-lg px-3 py-2.5 text-sm font-medium text-forest/90 hover:bg-sage/10"
                >
                  {item.label}
                </Link>
              </li>
            ))}
            <li>
              <Link
                href="/account"
                onClick={() => setOpen(false)}
                className="block rounded-lg px-3 py-2.5 text-sm font-medium text-forest/90 hover:bg-sage/10"
              >
                Account
              </Link>
            </li>
            {isAdmin && (
              <li>
                <Link
                  href="/admin"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2.5 text-sm font-medium text-brown hover:bg-sage/10"
                >
                  <LayoutDashboard className="h-4 w-4" />
                  Dashboard
                </Link>
              </li>
            )}
          </ul>
        </div>
      )}
    </header>
  );
}
