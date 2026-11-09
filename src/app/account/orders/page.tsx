import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { StatusBadge } from "@/components/orders/status-badge";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, type OrderStatus } from "@/lib/orders";
import { formatPrice, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Your Orders" };

type OrderRow = {
  id: string;
  order_number: string;
  status: OrderStatus;
  total_cents: number;
  created_at: string;
  order_items: { quantity: number }[];
};

export default async function AccountOrdersPage() {
  const user = await requireUser("/account/orders");
  const supabase = await createClient();
  const { data } = await supabase
    .from("orders")
    .select("id, order_number, status, total_cents, created_at, order_items(quantity)")
    .eq("user_id", user.id)
    .neq("status", "awaiting_payment")
    .order("created_at", { ascending: false });

  const orders = (data as OrderRow[]) ?? [];

  if (orders.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-serif text-xl">Your orders</h2>
        <div className="mt-4 rounded-xl border border-dashed border-line bg-cream-dark/40 p-10 text-center">
          <p className="text-sm text-muted">You haven&apos;t placed an order yet.</p>
          <Link href="/shop" className={cn(buttonVariants({ variant: "secondary" }), "mt-4")}>
            Browse the shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-4 sm:p-6">
      <h2 className="px-2 font-serif text-xl">Your orders</h2>
      <ul className="mt-4 divide-y divide-line">
        {orders.map((order) => {
          const itemCount = order.order_items.reduce((n, i) => n + i.quantity, 0);
          return (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className="flex items-center justify-between gap-4 rounded-xl px-2 py-4 transition-colors hover:bg-cream-dark/40"
              >
                <div>
                  <p className="font-medium text-forest">{order.order_number}</p>
                  <p className="text-sm text-muted">
                    {formatDate(order.created_at)} · {itemCount}{" "}
                    {itemCount === 1 ? "item" : "items"}
                  </p>
                </div>
                <div className="flex items-center gap-4">
                  <StatusBadge status={order.status} />
                  <span className="font-medium text-forest">
                    {formatPrice(order.total_cents)}
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
