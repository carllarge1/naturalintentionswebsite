import type { Metadata } from "next";
import { Trash2, Plus } from "lucide-react";
import { Input, Label } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/server";
import {
  createDiscountAction,
  toggleDiscountAction,
  deleteDiscountAction,
} from "@/lib/actions/admin-discounts";
import { formatPrice } from "@/lib/utils";
import { formatDate } from "@/lib/orders";

export const metadata: Metadata = { title: "Admin — Discounts" };

type Row = {
  id: string;
  code: string;
  discount_type: "percentage" | "fixed_amount";
  value: number;
  min_order_cents: number;
  max_redemptions: number | null;
  times_redeemed: number;
  expires_at: string | null;
  is_active: boolean;
};

export default async function AdminDiscountsPage() {
  const supabase = await createClient();
  const { data } = await supabase
    .from("discount_codes")
    .select("*")
    .order("created_at", { ascending: false });
  const codes = (data as Row[]) ?? [];

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
          Promotions
        </p>
        <h1 className="mt-2 font-serif text-[1.8rem] leading-[1.08] text-forest sm:text-[2.15rem]">
          Discount codes
        </h1>
      </header>

      <form
        action={createDiscountAction}
        className="grid gap-4 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-2 sm:p-6 lg:grid-cols-3"
      >
        <h2 className="border-b border-line pb-3 font-serif text-lg text-forest sm:col-span-2 lg:col-span-3">
          Create a code
        </h2>
        <div>
          <Label htmlFor="code">Code</Label>
          <Input id="code" name="code" placeholder="SPRING10" required />
        </div>
        <div>
          <Label htmlFor="discount_type">Type</Label>
          <select
            id="discount_type"
            name="discount_type"
            className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm shadow-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
          >
            <option value="percentage">Percentage (%)</option>
            <option value="fixed_amount">Fixed amount ($)</option>
          </select>
        </div>
        <div>
          <Label htmlFor="value">Value (% or $)</Label>
          <Input id="value" name="value" type="number" step="0.01" min="0" required />
        </div>
        <div>
          <Label htmlFor="min_order">Min order ($, optional)</Label>
          <Input id="min_order" name="min_order" type="number" step="0.01" min="0" />
        </div>
        <div>
          <Label htmlFor="max_redemptions">Max uses (optional)</Label>
          <Input id="max_redemptions" name="max_redemptions" type="number" min="1" />
        </div>
        <div>
          <Label htmlFor="expires_at">Expires (optional)</Label>
          <Input id="expires_at" name="expires_at" type="date" />
        </div>
        <div className="sm:col-span-2 lg:col-span-3">
          <Button type="submit">
            <Plus className="h-4 w-4" /> Create code
          </Button>
        </div>
      </form>

      {codes.length === 0 ? (
        <div className="rounded-[1.5rem] border border-dashed border-beige-dark bg-surface/70 p-10 text-center">
          <p className="text-sm text-muted">No discount codes yet.</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-line bg-surface">
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/50 text-left text-[0.65rem] font-semibold uppercase tracking-[0.18em] text-muted">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Code</th>
                <th className="px-5 py-3.5 font-semibold">Discount</th>
                <th className="hidden px-5 py-3.5 font-semibold sm:table-cell">Used</th>
                <th className="hidden px-5 py-3.5 font-semibold md:table-cell">Expires</th>
                <th className="px-5 py-3.5 font-semibold">Active</th>
                <th className="px-5 py-3.5"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {codes.map((c) => (
                <tr key={c.id} className="transition-colors hover:bg-cream-dark/30">
                  <td className="px-5 py-4 font-medium text-forest">{c.code}</td>
                  <td className="px-5 py-4 text-muted">
                    {c.discount_type === "percentage"
                      ? `${c.value}% off`
                      : `${formatPrice(c.value)} off`}
                    {c.min_order_cents > 0 ? ` · min ${formatPrice(c.min_order_cents)}` : ""}
                  </td>
                  <td className="hidden px-5 py-4 text-muted sm:table-cell">
                    {c.times_redeemed}
                    {c.max_redemptions != null ? ` / ${c.max_redemptions}` : ""}
                  </td>
                  <td className="hidden px-5 py-4 text-muted md:table-cell">
                    {c.expires_at ? formatDate(c.expires_at) : "—"}
                  </td>
                  <td className="px-5 py-4">
                    <form action={toggleDiscountAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="is_active" value={String(c.is_active)} />
                      <button
                        type="submit"
                        className={
                          c.is_active
                            ? "rounded-full bg-sage/20 px-2.5 py-1 text-xs font-medium text-sage-dark transition-colors hover:bg-sage/30"
                            : "rounded-full bg-line/60 px-2.5 py-1 text-xs font-medium text-muted transition-colors hover:bg-line"
                        }
                      >
                        {c.is_active ? "Active" : "Inactive"}
                      </button>
                    </form>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <form action={deleteDiscountAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <button
                        type="submit"
                        aria-label="Delete code"
                        className="rounded-full p-2 text-muted transition-colors hover:bg-brown/5 hover:text-brown"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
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
