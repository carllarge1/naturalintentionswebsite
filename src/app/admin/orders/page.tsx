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
          "whitespace-nowrap rounded-full border px-3.5 py-1.5 text-sm font-medium transition-colors duration-300",
          active
            ? "border-forest bg-forest text-cream"
            : "border-line bg-surface text-forest/75 hover:border-sage/50 hover:bg-sage/10",
        )}
      >
        {label}
      </Link>
    );
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Fulfilment
        </p>
        <h1 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest sm:text-[2.15rem]">
          Orders
        </h1>
      </header>

      <form className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          name="q"
          defaultValue={q ?? ""}
          placeholder="Search order # or email…"
          className="h-11 w-full rounded-full border border-line bg-surface pl-10 pr-4 text-sm shadow-sm placeholder:text-muted/70 focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
        />
      </form>

      <div className="flex gap-2 overflow-x-auto pb-1">
        {chip("All", null)}
        {ORDER_STATUS_FLOW.filter((s) => s !== "awaiting_payment").map((s) =>
          chip(statusLabel(s), s),
        )}
      </div>

      {orders.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-10 text-center">
          <p className="text-sm text-muted">No orders found.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/50 text-left text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Order</th>
                <th className="hidden px-5 py-3.5 font-semibold sm:table-cell">Customer</th>
                <th className="hidden px-5 py-3.5 font-semibold md:table-cell">Date</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="px-5 py-3.5 text-right font-semibold">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {orders.map((o) => (
                <tr key={o.id} className="transition-colors hover:bg-cream-dark/30">
                  <td className="px-5 py-4">
                    <Link
                      href={`/admin/orders/${o.id}`}
                      className="link-underline pb-0.5 font-medium text-forest"
                    >
                      {o.order_number}
                    </Link>
                  </td>
                  <td className="hidden max-w-48 truncate px-5 py-4 text-muted sm:table-cell">
                    {o.customer_email ?? "—"}
                  </td>
                  <td className="hidden px-5 py-4 text-muted md:table-cell">
                    {formatDate(o.created_at)}
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={o.status} />
                  </td>
                  <td className="px-5 py-4 text-right font-serif text-[1.02rem] text-forest">
                    {formatPrice(o.total_cents)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
