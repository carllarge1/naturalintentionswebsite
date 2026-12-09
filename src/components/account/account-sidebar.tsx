"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Repeat,
  Heart,
  MapPin,
  UserCog,
  LogOut,
  ShieldCheck,
} from "lucide-react";
import { signOutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/account", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/account/orders", label: "Orders", icon: Package },
  { href: "/account/subscriptions", label: "Subscriptions", icon: Repeat },
  { href: "/account/wishlist", label: "Wishlist", icon: Heart },
  { href: "/account/addresses", label: "Addresses", icon: MapPin },
  { href: "/account/profile", label: "Profile", icon: UserCog },
];

export function AccountSidebar({ isAdmin = false }: { isAdmin?: boolean }) {
  const pathname = usePathname();

  return (
    <nav className="flex flex-col gap-1.5">
      {NAV.map(({ href, label, icon: Icon, exact }) => {
        const active = exact ? pathname === href : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={active ? "page" : undefined}
            className={cn(
              "group flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-all duration-300",
              active
                ? "bg-forest text-cream shadow-[var(--shadow-soft)]"
                : "text-forest/75 hover:bg-sage/10 hover:text-forest",
            )}
          >
            <Icon
              className={cn(
                "h-4 w-4 transition-colors duration-300",
                active
                  ? "text-sage-light"
                  : "text-sage-dark/70 group-hover:text-sage-dark",
              )}
            />
            {label}
          </Link>
        );
      })}

      {isAdmin && (
        <Link
          href="/admin"
          className="mt-2 flex items-center gap-3 rounded-full border border-brown/25 px-4 py-2.5 text-sm font-medium text-brown transition-colors duration-300 hover:border-brown/50 hover:bg-brown/5"
        >
          <ShieldCheck className="h-4 w-4" />
          Admin dashboard
        </Link>
      )}

      <form action={signOutAction} className="mt-4 border-t border-line pt-4">
        <button
          type="submit"
          className="flex w-full items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium text-forest/75 transition-colors duration-300 hover:bg-brown/5 hover:text-brown"
        >
          <LogOut className="h-4 w-4" />
          Sign out
        </button>
      </form>
    </nav>
  );
}
