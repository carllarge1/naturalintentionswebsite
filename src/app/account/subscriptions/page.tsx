import type { Metadata } from "next";
import Link from "next/link";
import { buttonVariants } from "@/components/ui/button";
import { ManageSubscriptionButton } from "@/components/subscriptions/manage-subscription-button";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate } from "@/lib/orders";
import { formatPrice, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Your Subscriptions" };

type Item = { product_name: string; variant_label: string | null; quantity: number };
type Sub = {
  id: string;
  plan_name: string | null;
  status: string;
  amount_cents: number | null;
  next_billing_at: string | null;
  cancel_at_period_end: boolean;
  subscription_items: Item[];
};

const STATUS_LABEL: Record<string, string> = {
  active: "Active",
  past_due: "Payment due",
  paused: "Paused",
  cancelled: "Cancelled",
  incomplete: "Incomplete",
};

export default async function AccountSubscriptionsPage() {
  const user = await requireUser("/account/subscriptions");
  const supabase = await createClient();
  const { data } = await supabase
    .from("subscriptions")
    .select(
      "id, plan_name, status, amount_cents, next_billing_at, cancel_at_period_end, subscription_items(product_name, variant_label, quantity)",
    )
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  const subs = (data as Sub[]) ?? [];
  const activeish = subs.filter((s) => s.status !== "incomplete");

  if (activeish.length === 0) {
    return (
      <div className="rounded-[1.5rem] border border-line bg-surface p-6 sm:p-8">
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Monthly boxes
        </p>
        <h2 className="mt-2 font-serif text-2xl text-forest">Your subscriptions</h2>
        <div className="mt-5 rounded-[1.5rem] border border-dashed border-beige-dark bg-cream-dark/40 p-10 text-center">
          <p className="text-sm leading-relaxed text-muted">
            You don&apos;t have any subscriptions yet.
          </p>
          <Link
            href="/subscriptions"
            className={cn(buttonVariants({ variant: "secondary" }), "mt-5")}
          >
            Start a monthly box
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {activeish.map((sub) => (
        <div
          key={sub.id}
          className="rounded-[1.5rem] border border-line bg-surface p-6 sm:p-7"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-serif text-xl text-forest">
                {sub.plan_name ?? "Monthly subscription"}
              </h2>
              <p className="mt-0.5 text-sm text-muted">
                {sub.amount_cents != null ? `${formatPrice(sub.amount_cents)} / month` : ""}
                {sub.next_billing_at ? ` · Next billing ${formatDate(sub.next_billing_at)}` : ""}
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-sage/15 px-3 py-1 text-xs font-medium text-sage-dark">
              <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-current opacity-60" />
              {STATUS_LABEL[sub.status] ?? sub.status}
            </span>
          </div>

          {sub.cancel_at_period_end && (
            <p className="mt-4 rounded-[1rem] border border-beige-dark bg-beige/40 px-4 py-3 text-sm leading-relaxed text-brown">
              This subscription will end at the close of the current billing period.
            </p>
          )}

          {sub.subscription_items.length > 0 && (
            <ul className="mt-5 divide-y divide-line border-t border-line text-sm text-muted">
              {sub.subscription_items.map((it, i) => (
                <li key={i} className="py-2.5">
                  <span className="font-serif italic text-sage-dark">
                    {it.quantity} ×
                  </span>{" "}
                  {it.product_name}
                  {it.variant_label ? ` (${it.variant_label})` : ""}
                </li>
              ))}
            </ul>
          )}

          <div className="mt-5 border-t border-line pt-5">
            <ManageSubscriptionButton />
          </div>
        </div>
      ))}
    </div>
  );
}
