"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard,
  Package,
  Store,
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
      <div className="hidden items-center gap-2.5 border-b border-line px-5 py-5 lg:flex">
        <span className="flex h-9 w-9 items-center justify-center rounded-full bg-sage/10">
          <LogoMark className="h-6 w-6" />
        </span>
        <div className="leading-tight">
          <p className="font-serif text-sm font-semibold text-forest">Natural Intentions</p>
          <p className="text-[0.65rem] uppercase tracking-[0.2em] text-sage-dark">Admin</p>
        </div>
      </div>

      <nav className="flex gap-1 overflow-x-auto p-3 lg:flex-col lg:overflow-visible">
        {NAV.map(({ href, label, icon: Icon, exact }) => {
          const active = exact ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex shrink-0 items-center gap-2.5 whitespace-nowrap rounded-xl px-3.5 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-sage-dark text-cream"
                  : "text-forest/75 hover:bg-sage/10 hover:text-forest",
              )}
            >
              <Icon className="h-4 w-4" />
              {label}
            </Link>
          );
        })}
      </nav>

      <div className="hidden border-t border-line p-3 lg:block">
        <Link
          href="/"
          className="flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-forest/75 hover:bg-sage/10"
        >
          <ExternalLink className="h-4 w-4" />
          View store
        </Link>
        <form action={signOutAction}>
          <button
            type="submit"
            className="flex w-full items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm font-medium text-forest/75 hover:bg-brown/5 hover:text-brown"
          >
            <LogOut className="h-4 w-4" />
            Sign out
          </button>
        </form>
        {email && (
          <p className="truncate px-3.5 pt-2 text-xs text-muted">{email}</p>
        )}
      </div>
    </aside>
  );
}
