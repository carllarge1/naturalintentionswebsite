import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StatusBadge } from "@/components/orders/status-badge";
import { createClient } from "@/lib/supabase/server";
import { formatDate, type OrderStatus } from "@/lib/orders";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Customer" };

export default async function AdminCustomerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const [{ data: profile }, { data: orders }, { data: subs }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("orders")
      .select("id, order_number, status, total_cents, created_at")
      .eq("user_id", id)
      .neq("status", "awaiting_payment")
      .order("created_at", { ascending: false }),
    supabase
      .from("subscriptions")
      .select("id, plan_name, status, amount_cents")
      .eq("user_id", id),
  ]);

  if (!profile) notFound();
  const orderList = orders ?? [];
  const totalSpent = orderList
    .filter((o) => o.status !== "cancelled")
    .reduce((n, o) => n + o.total_cents, 0);

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        href="/admin/customers"
        className="group inline-flex items-center gap-1.5 text-sm font-medium text-sage-dark"
      >
        <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-0.5" />
        <span className="link-underline pb-0.5">Customers</span>
      </Link>

      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Customer
        </p>
        <h1 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest">
          {profile.full_name || "Customer"}
        </h1>
        <p className="mt-1.5 text-sm text-muted">{profile.email}</p>
        {profile.phone && <p className="text-sm text-muted">{profile.phone}</p>}
        <div className="mt-5 flex flex-wrap gap-x-10 gap-y-4 border-t border-line pt-5 text-sm">
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Orders
            </p>
            <p className="mt-1.5 font-serif text-2xl leading-none text-forest">
              {orderList.length}
            </p>
          </div>
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Total spent
            </p>
            <p className="mt-1.5 font-serif text-2xl leading-none text-forest">
              {formatPrice(totalSpent)}
            </p>
          </div>
          <div>
            <p className="text-[0.65rem] font-semibold uppercase tracking-[0.16em] text-muted">
              Joined
            </p>
            <p className="mt-1.5 font-serif text-2xl leading-none text-forest">
              {formatDate(profile.created_at)}
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="border-b border-line pb-3 font-serif text-lg text-forest">
          Order history
        </h2>
        {orderList.length === 0 ? (
          <div className="mt-4 rounded-[1.25rem] border border-dashed border-beige-dark bg-cream-dark/20 p-6 text-center">
            <p className="text-sm text-muted">No orders yet.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {orderList.map((o) => (
              <li key={o.id}>
                <Link
                  href={`/admin/orders/${o.id}`}
                  className="flex items-center justify-between gap-3 rounded-xl px-2 py-3.5 transition-colors hover:bg-cream-dark/30"
                >
                  <div>
                    <p className="font-medium text-forest">{o.order_number}</p>
                    <p className="text-xs text-muted">{formatDate(o.created_at)}</p>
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

      {subs && subs.length > 0 && (
        <div className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="border-b border-line pb-3 font-serif text-lg text-forest">
            Subscriptions
          </h2>
          <ul className="mt-3 space-y-2.5 text-sm">
            {subs.map((s) => (
              <li key={s.id} className="flex justify-between gap-3">
                <span className="text-forest">{s.plan_name ?? "Subscription"}</span>
                <span className="text-muted">{s.status}</span>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
