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
      <header>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Recurring
        </p>
        <h1 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest sm:text-[2.15rem]">
          Subscriptions
        </h1>
      </header>

      {subs.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-10 text-center">
          <p className="mx-auto max-w-md text-sm leading-relaxed text-muted">
            No subscriptions yet. The recurring monthly subscription service
            (Stripe Billing) is built in the next phase — active subscriptions
            will appear and be manageable here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/50 text-left text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Customer</th>
                <th className="px-5 py-3.5 font-semibold">Plan</th>
                <th className="px-5 py-3.5 font-semibold">Status</th>
                <th className="hidden px-5 py-3.5 font-semibold sm:table-cell">Next billing</th>
                <th className="px-5 py-3.5 text-right font-semibold">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {subs.map((s) => (
                <tr key={s.id} className="transition-colors hover:bg-cream-dark/30">
                  <td className="px-5 py-4 text-muted">{s.profiles?.email ?? "—"}</td>
                  <td className="px-5 py-4 text-forest">{s.plan_name ?? "—"}</td>
                  <td className="px-5 py-4 text-muted">{s.status}</td>
                  <td className="hidden px-5 py-4 text-muted sm:table-cell">
                    {s.next_billing_at ? formatDate(s.next_billing_at) : "—"}
                  </td>
                  <td className="px-5 py-4 text-right font-serif text-[1.02rem] text-forest">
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
