"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Store,
  Camera,
  Tag,
  Star,
  Users,
  Repeat,
  Mail,
  ExternalLink,
  LogOut,
} from "lucide-react";
import { LogoMark } from "@/components/brand/logo";
import { signOutAction } from "@/lib/actions/auth";
import { cn } from "@/lib/utils";

const NAV = [
  { href: "/admin", label: "Overview", icon: LayoutDashboard, exact: true },
  { href: "/admin/orders", label: "Orders", icon: Package },
  { href: "/admin/products", label: "Manage Marketplace", icon: Store },
  { href: "/admin/site-images", label: "Site photos", icon: Camera },
  { href: "/admin/discounts", label: "Discounts", icon: Tag },
  { href: "/admin/reviews", label: "Reviews", icon: Star },
  { href: "/admin/customers", label: "Customers", icon: Users },
  { href: "/admin/subscriptions", label: "Subscriptions", icon: Repeat },
  { href: "/admin/newsletter", label: "Newsletter", icon: Mail },
];

export function AdminSidebar({ email }: { email?: string }) {
  const pathname = usePathname();

  return (
    <aside className="shrink-0 border-b border-line bg-surface lg:min-h-screen lg:w-64 lg:border-b-0 lg:border-r">
      {/* Brand lockup */}
      <div className="border-b border-line px-4 py-4 lg:px-5 lg:py-6">
        <Link href="/admin" className="group inline-flex items-center gap-2.5">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-sage/10 ring-1 ring-sage/25 transition-colors duration-300 group-hover:bg-sage/20">
            <LogoMark className="h-6 w-6 text-sage-dark" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-serif text-[1.02rem] font-semibold tracking-[-0.01em] text-forest">
              Natural Intentions
            </span>
            <span className="mt-1 text-[0.6rem] font-semibold uppercase tracking-[0.3em] text-sage-dark">
              Soap · Admin
            </span>
          </span>
        </Link>
      </div>

      <nav
        aria-label="Admin sections"
        className="flex gap-1.5 overflow-x-auto p-3 lg:flex-col lg:overflow-visible lg:p-4"
      >
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={cn(
                "flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-full px-4 py-2.5 text-sm font-medium transition-colors duration-300",
                active
                  ? "bg-forest text-cream shadow-[0_10px_24px_-12px_rgba(34,43,28,0.55)]"
                  : "text-forest/75 hover:bg-sage/10 hover:text-forest",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4",
                  active ? "text-sage-light" : "text-sage-dark",
                )}
              />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-line p-4 lg:block">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium text-forest/75 transition-colors duration-300 hover:bg-sage/10 hover:text-forest"
        >
          <ExternalLink className="h-4 w-4 text-sage-dark" />
          View store
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-full px-4 py-2.5 text-sm font-medium text-forest/75 transition-colors duration-300 hover:bg-brown/5 hover:text-brown"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </form>
        {email && (
          <p className="mt-2 truncate border-t border-line px-4 pt-3 text-xs text-muted">
            {email}
          </p>
        )}
      </div>
    </aside>
  );
}
