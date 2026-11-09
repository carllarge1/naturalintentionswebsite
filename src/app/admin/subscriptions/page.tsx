import type { Metadata } from "next";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/orders";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Subscriptions" };

type Row = {
  id: string;
  plan_name: string | null;
  status: string;
  amount_cents: number | null;
  next_billing_at: string | null;
  profiles: { email: string | null } | null;
};

export default async function AdminSubscriptionsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select("id, plan_name, status, amount_cents, next_billing_at, profiles(email)")
    .order("created_at", { ascending: false });
  const subs = (data as unknown as Row[]) ?? [];

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-semibold text-forest sm:text-3xl">Subscriptions</h1>

      {subs.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
          <p className="text-sm text-muted">
            No subscriptions yet. The recurring monthly subscription service
            (Stripe Billing) is built in the next phase — active subscriptions
            will appear and be manageable here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/40 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Customer</th>
                <th className="px-4 py-3 font-medium">Plan</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Next billing</th>
                <th className="px-4 py-3 text-right font-medium">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subs.map((s) => (
                <tr key={s.id}>
                  <td className="px-4 py-3 text-muted">{s.profiles?.email ?? "—"}</td>
                  <td className="px-4 py-3 text-forest">{s.plan_name ?? "—"}</td>
                  <td className="px-4 py-3 text-muted">{s.status}</td>
                  <td className="hidden px-4 py-3 text-muted sm:table-cell">
                    {s.next_billing_at ? formatDate(s.next_billing_at) : "—"}
                  </td>
                  <td className="px-4 py-3 text-right text-forest">
                    {s.amount_cents != null ? formatPrice(s.amount_cents) : "—"}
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
