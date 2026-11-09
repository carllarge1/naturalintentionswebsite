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
} from "lucide-react";
import { StatusBadge } from "@/components/orders/status-badge";
import { getAdminStats, getRecentOrders, getLowStockProducts } from "@/lib/queries/admin";
import { formatDate, type OrderStatus } from "@/lib/orders";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Overview" };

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
        <h1 className="text-2xl font-semibold text-forest sm:text-3xl">Overview</h1>
        <p className="mt-1 text-sm text-muted">Your store at a glance.</p>
      </header>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-2xl border border-line bg-surface p-5">
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted">{label}</span>
              <Icon className="h-4 w-4 text-sage-dark" />
            </div>
            <p className="mt-2 font-serif text-2xl text-forest">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        {/* Recent orders */}
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg">Recent orders</h2>
            <Link href="/admin/orders" className="text-sm text-sage-dark hover:underline">
              View all
            </Link>
          </div>
          {recent.length === 0 ? (
            <p className="mt-4 text-sm text-muted">No orders yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-line">
              {recent.map((o) => (
                <li key={o.id}>
                  <Link
                    href={`/admin/orders/${o.id}`}
                    className="flex items-center justify-between gap-3 rounded-lg px-1 py-3 hover:bg-cream-dark/40"
                  >
                    <div className="min-w-0">
                      <p className="font-medium text-forest">{o.order_number}</p>
                      <p className="truncate text-xs text-muted">
                        {o.customer_email ?? "—"} · {formatDate(o.created_at)}
                      </p>
                    </div>
                    <div className="flex items-center gap-3">
                      <StatusBadge status={o.status as OrderStatus} />
                      <span className="text-sm font-medium text-forest">
                        {formatPrice(o.total_cents)}
                      </span>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>

        {/* Low stock */}
        <div className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
          <h2 className="font-serif text-lg">Low stock</h2>
          {lowStock.length === 0 ? (
            <p className="mt-4 text-sm text-muted">Nothing running low. 🌿</p>
          ) : (
            <ul className="mt-4 space-y-2">
              {lowStock.map((p) => (
                <li key={p.id}>
                  <Link
                    href={`/admin/products/${p.id}`}
                    className="flex items-center justify-between rounded-lg px-1 py-2 text-sm hover:bg-cream-dark/40"
                  >
                    <span className="truncate text-forest">{p.name}</span>
                    <span className="font-medium text-brown">{p.stock_quantity} left</span>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}
