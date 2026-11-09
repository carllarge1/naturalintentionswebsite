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
      <Link href="/admin/customers" className="inline-flex items-center gap-1.5 text-sm text-sage-dark hover:underline">
        <ArrowLeft className="h-4 w-4" /> Customers
      </Link>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h1 className="text-2xl font-semibold text-forest">{profile.full_name || "Customer"}</h1>
        <p className="mt-1 text-sm text-muted">{profile.email}</p>
        {profile.phone && <p className="text-sm text-muted">{profile.phone}</p>}
        <div className="mt-4 flex flex-wrap gap-6 text-sm">
          <div>
            <p className="text-muted">Orders</p>
            <p className="font-serif text-xl text-forest">{orderList.length}</p>
          </div>
          <div>
            <p className="text-muted">Total spent</p>
            <p className="font-serif text-xl text-forest">{formatPrice(totalSpent)}</p>
          </div>
          <div>
            <p className="text-muted">Joined</p>
            <p className="font-serif text-xl text-forest">{formatDate(profile.created_at)}</p>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-surface p-6">
        <h2 className="font-serif text-lg">Order history</h2>
        {orderList.length === 0 ? (
          <p className="mt-3 text-sm text-muted">No orders yet.</p>
        ) : (
          <ul className="mt-3 divide-y divide-line">
            {orderList.map((o) => (
              <li key={o.id}>
                <Link href={`/admin/orders/${o.id}`} className="flex items-center justify-between gap-3 py-3 hover:opacity-80">
                  <div>
                    <p className="font-medium text-forest">{o.order_number}</p>
                    <p className="text-xs text-muted">{formatDate(o.created_at)}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <StatusBadge status={o.status as OrderStatus} />
                    <span className="font-medium text-forest">{formatPrice(o.total_cents)}</span>
                  </div>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>

      {subs && subs.length > 0 && (
        <div className="rounded-2xl border border-line bg-surface p-6">
          <h2 className="font-serif text-lg">Subscriptions</h2>
          <ul className="mt-3 space-y-2 text-sm">
            {subs.map((s) => (
              <li key={s.id} className="flex justify-between">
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
