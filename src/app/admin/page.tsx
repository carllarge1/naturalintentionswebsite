import type { Metadata } from "next";
import Link from "next/link";
import {
  DollarSign,
  ShoppingCart,
  Clock,
  Users,
  Repeat,
  AlertTriangle,
  Truck,
  CheckCircle2,
  Camera,
  Store,
  Tags,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { StatusBadge } from "@/components/orders/status-badge";
import { Reveal } from "@/components/motion/reveal";
import { Flourish } from "@/components/brand/botanicals";
import { getAdminStats, getRecentOrders, getLowStockProducts } from "@/lib/queries/admin";
import { formatDate, type OrderStatus } from "@/lib/orders";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Overview" };

const PHOTO_LINKS = [
  {
    href: "/admin/site-images",
    icon: Camera,
    title: "Site photos",
    blurb: "Homepage hero, Gina's portrait & the About photography",
  },
  {
    href: "/admin/products",
    icon: Store,
    title: "Product photos",
    blurb: "On each product in Manage Marketplace",
  },
  {
    href: "/admin/products/categories",
    icon: Tags,
    title: "Category tiles",
    blurb: "The shop-by-category photos on the homepage",
  },
];

export default async function AdminOverviewPage() {
  const [stats, recent, lowStock] = await Promise.all([
    getAdminStats(),
    getRecentOrders(8),
    getLowStockProducts(6),
  ]);

  const cards = [
    { label: "Revenue (paid)", value: formatPrice(stats.revenueCents), icon: DollarSign },
    { label: "Orders", value: stats.totalOrders, icon: ShoppingCart },
    { label: "To fulfil", value: stats.toFulfil, icon: Clock },
    { label: "Dispatched", value: stats.dispatched, icon: Truck },
    { label: "Delivered", value: stats.delivered, icon: CheckCircle2 },
    { label: "Customers", value: stats.customers, icon: Users },
    { label: "Active subscriptions", value: stats.activeSubscriptions, icon: Repeat },
    { label: "Low stock", value: stats.lowStock, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-8">
      <header>
        <Flourish className="mb-4" />
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Dashboard
        </p>
        <h1 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest sm:text-[2.15rem]">
          Overview
        </h1>
        <p className="mt-1.5 text-sm text-muted">Your store at a glance.</p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }, i) => (
          <Reveal key={label} delay={i * 60}>
            <div className="group relative overflow-hidden rounded-2xl border border-line bg-surface p-5">
              <span
                aria-hidden="true"
                className="absolute left-0 top-0 h-px w-10 bg-sage-dark transition-all duration-500 group-hover:w-full"
              />
              <div className="flex items-start justify-between gap-2">
                <span className="pt-1 text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted">
                  {label}
                </span>
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage/10 text-sage-dark">
                  <Icon className="h-4 w-4" />
                </span>
              </div>
              <p className="mt-3 font-serif text-3xl leading-none text-forest">
                {value}
              </p>
            </div>
          </Reveal>
        ))}
      </div>

      {/* Photography — every photo on the site is editable from the dashboard */}
      <Reveal>
        <section
          aria-labelledby="photography-heading"
          className="rounded-2xl border border-line bg-surface p-5 sm:p-6"
        >
          <h2 id="photography-heading" className="font-serif text-lg text-forest">
            Photography
          </h2>
          <p className="mt-0.5 text-sm text-muted">
            Every photo on the site is editable from the dashboard.
          </p>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {PHOTO_LINKS.map(({ href, icon: Icon, title, blurb }) => (
              <PhotoLink key={href} href={href} icon={Icon} title={title} blurb={blurb} />
            ))}
          </div>
        </section>
      </Reveal>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Recent orders */}
        <Reveal>
          <div className="h-full rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
              <h2 className="font-serif text-lg text-forest">Recent orders</h2>
              <Link
                href="/admin/orders"
                className="link-underline pb-0.5 text-sm font-medium text-sage-dark"
              >
                View all
              </Link>
            </div>
            {recent.length === 0 ? (
              <div className="mt-4 rounded-[1.25rem] border border-dashed border-beige-dark bg-cream-dark/20 p-6 text-center">
                <p className="text-sm text-muted">No orders yet.</p>
              </div>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {recent.map((o) => (
                  <li key={o.id}>
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-cream-dark/30"
                    >
                      <div className="min-w-0">
                        <p className="font-medium text-forest">{o.order_number}</p>
                        <p className="truncate text-xs text-muted">
                          {o.customer_email ?? "—"} · {formatDate(o.created_at)}
                        </p>
                      </div>
                      <div className="flex items-center gap-3">
                        <StatusBadge status={o.status as OrderStatus} />
                        <span className="font-serif text-[1.02rem] text-forest">
                          {formatPrice(o.total_cents)}
                        </span>
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>

        {/* Low stock */}
        <Reveal delay={90}>
          <div className="h-full rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <div className="border-b border-line pb-4">
              <h2 className="font-serif text-lg text-forest">Low stock</h2>
            </div>
            {lowStock.length === 0 ? (
              <div className="mt-4 rounded-[1.25rem] border border-dashed border-beige-dark bg-cream-dark/20 p-6 text-center">
                <p className="text-sm text-muted">Nothing running low. 🌿</p>
              </div>
            ) : (
              <ul className="mt-2 divide-y divide-line">
                {lowStock.map((p) => (
                  <li key={p.id}>
                    <Link
                      href={`/admin/products/${p.id}`}
                      className="flex items-center justify-between gap-3 rounded-xl px-2 py-3 text-sm transition-colors hover:bg-cream-dark/30"
                    >
                      <span className="truncate text-forest">{p.name}</span>
                      <span className="shrink-0 font-medium text-brown">
                        {p.stock_quantity} left
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </Reveal>
      </div>
    </div>
  );
}

function PhotoLink({
  href,
  icon: Icon,
  title,
  blurb,
}: {
  href: string;
  icon: LucideIcon;
  title: string;
  blurb: string;
}) {
  return (
    <Link
      href={href}
      className="group flex items-center gap-3 rounded-[1.25rem] border border-line bg-cream-dark/20 px-4 py-3.5 transition-colors duration-300 hover:border-sage/50 hover:bg-sage/10"
    >
      <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-sage/10 text-sage-dark">
        <Icon className="h-4 w-4" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block font-serif text-[0.98rem] text-forest">{title}</span>
        <span className="block truncate text-xs text-muted">{blurb}</span>
      </span>
      <ArrowRight
        aria-hidden="true"
        className="h-4 w-4 shrink-0 text-sage-dark transition-transform duration-300 group-hover:translate-x-1"
      />
    </Link>
  );
}
