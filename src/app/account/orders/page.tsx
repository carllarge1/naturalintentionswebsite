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
      <div className="rounded-[1.5rem] border border-line bg-surface p-6 sm:p-8">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Order history
        </p>
        <h2 className="mt-2 font-serif text-2xl text-forest">Your orders</h2>
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-beige-dark bg-cream-dark/40 p-10 text-center">
          <p className="text-sm leading-relaxed text-muted">
            You haven&apos;t placed an order yet.
          </p>
          <Link href="/shop" className={cn(buttonVariants({ variant: "secondary" }), "mt-5")}>
            Browse the shop
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="rounded-[1.5rem] border border-line bg-surface p-5 sm:p-7">
      <div className="px-2">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Order history
        </p>
        <h2 className="mt-2 font-serif text-2xl text-forest">Your orders</h2>
      </div>
      <ul className="mt-5 divide-y divide-line">
        {orders.map((order) => {
          const itemCount = order.order_items.reduce((n, i) => n + i.quantity, 0);
          return (
            <li key={order.id}>
              <Link
                href={`/account/orders/${order.id}`}
                className="group flex items-center justify-between gap-4 rounded-[1rem] px-2 py-4 transition-colors duration-300 hover:bg-cream-dark/40 sm:px-3"
              >
                <div className="min-w-0">
                  <p className="font-serif text-[1.05rem] text-forest">
                    {order.order_number}
                  </p>
                  <p className="mt-0.5 text-sm text-muted">
                    {formatDate(order.created_at)} · {itemCount}{" "}
                    {itemCount === 1 ? "item" : "items"}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-3 sm:gap-4">
                  <StatusBadge status={order.status} />
                  <span className="font-medium text-forest">
                    {formatPrice(order.total_cents)}
                  </span>
                  <span className="hidden h-9 w-9 items-center justify-center rounded-full border border-line text-sage-dark transition-all duration-300 group-hover:border-forest group-hover:bg-forest group-hover:text-cream sm:flex">
                    <ChevronRight className="h-4 w-4" />
                  </span>
                  <ChevronRight className="h-4 w-4 text-muted sm:hidden" />
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
