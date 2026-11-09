import type { Metadata } from "next";
import Link from "next/link";
import { Search } from "lucide-react";
import { StatusBadge } from "@/components/orders/status-badge";
import { createClient } from "@/lib/supabase/server";
import { ORDER_STATUS_FLOW, statusLabel, formatDate, type OrderStatus } from "@/lib/orders";
import { formatPrice, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Orders" };

type Row = {
  id: string;
  order_number: string;
  status: OrderStatus;
  payment_status: string;
  total_cents: number;
  customer_email: string | null;
  created_at: string;
};

export default async function AdminOrdersPage({
  searchParams,
}: {
  searchParams: Promise<{ status?: string; q?: string }>;
}) {
  const { status, q } = await searchParams;
  const supabase = await createClient();

  let query = supabase
    .from("orders")
    .select("id, order_number, status, payment_status, total_cents, customer_email, created_at")
    .order("created_at", { ascending: false })
    .limit(100);

  if (status && ORDER_STATUS_FLOW.includes(status as OrderStatus)) {
    query = query.eq("status", status);
  } else {
    query = query.neq("status", "awaiting_payment");
  }
  const safeQ = q?.trim().replace(/[,()*]/g, "");
  if (safeQ) {
    query = query.or(
      `order_number.ilike.%${safeQ}%,customer_email.ilike.%${safeQ}%`,
    );
  }

  const { data } = await query;
  const orders = (data as Row[]) ?? [];

  const chip = (label: string, value: string | null) => {
    const active = (value ?? "") === (status ?? "");
    const href = value ? `/admin/orders?status=${value}` : "/admin/orders";
    return (
      <Link
        key={label}
        href={href}
        className={cn(
          "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors",
          active
            ? "border-sage-dark bg-sage-dark text-cream"
            : "border-line bg-surface text-forest/75 hover:border-sage/50",
        )}
      >
        {label}
      </Link>
    );
  };

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-forest sm:text-3xl">Orders</h1>

      <form className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search order # or email…"
          className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
        />
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {chip("All", null)}
        {ORDER_STATUS_FLOW.filter((s) => s !== "awaiting_payment").map((s) =>
          chip(statusLabel(s), s),
        )}
      </div>

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {orders.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted">No orders found.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/40 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Order</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Customer</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Date</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="hover:bg-cream-dark/30">
                  <td className="px-4 py-3">
                    <Link href={`/admin/orders/${o.id}`} className="font-medium text-sage-dark hover:underline">
                      {o.order_number}
                    </Link>
                  </td>
                  <td className="hidden max-w-48 truncate px-4 py-3 text-muted sm:table-cell">
                    {o.customer_email ?? "—"}
                  </td>
                  <td className="hidden px-4 py-3 text-muted md:table-cell">
                    {formatDate(o.created_at)}
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-4 py-3 text-right font-medium text-forest">
                    {formatPrice(o.total_cents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
