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
      <h1 className="text-2xl font-semibold text-forest sm:text-3xl">Discount codes</h1>

      <form
        action={createDiscountAction}
        className="grid gap-4 rounded-2xl border border-line bg-surface p-5 sm:grid-cols-2 lg:grid-cols-3"
      >
        <div>
          <Label htmlFor="code">Code</Label>
          <Input id="code" name="code" placeholder="SPRING10" required />
        </div>
        <div>
          <Label htmlFor="discount_type">Type</Label>
          <select
            id="discount_type"
            name="discount_type"
            className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm focus:border-sage focus:outline-none focus:ring-2 focus:ring-sage/30"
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

      <div className="overflow-hidden rounded-2xl border border-line bg-surface">
        {codes.length === 0 ? (
          <p className="p-10 text-center text-sm text-muted">No discount codes yet.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="border-b border-line bg-cream-dark/40 text-left text-xs uppercase tracking-wide text-muted">
              <tr>
                <th className="px-4 py-3 font-medium">Code</th>
                <th className="px-4 py-3 font-medium">Discount</th>
                <th className="hidden px-4 py-3 font-medium sm:table-cell">Used</th>
                <th className="hidden px-4 py-3 font-medium md:table-cell">Expires</th>
                <th className="px-4 py-3 font-medium">Active</th>
                <th className="px-4 py-3"></th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line">
              {codes.map((c) => (
                <tr key={c.id}>
                  <td className="px-4 py-3 font-medium text-forest">{c.code}</td>
                  <td className="px-4 py-3 text-muted">
                    {c.discount_type === "percentage"
                      ? `${c.value}% off`
                      : `${formatPrice(c.value)} off`}
                    {c.min_order_cents > 0 ? ` · min ${formatPrice(c.min_order_cents)}` : ""}
                  </td>
                  <td className="hidden px-4 py-3 text-muted sm:table-cell">
                    {c.times_redeemed}
                    {c.max_redemptions != null ? ` / ${c.max_redemptions}` : ""}
                  </td>
                  <td className="hidden px-4 py-3 text-muted md:table-cell">
                    {c.expires_at ? formatDate(c.expires_at) : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <form action={toggleDiscountAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <input type="hidden" name="is_active" value={String(c.is_active)} />
                      <button
                        type="submit"
                        className={
                          c.is_active
                            ? "rounded-full bg-sage/20 px-2.5 py-1 text-xs font-medium text-sage-dark"
                            : "rounded-full bg-line/60 px-2.5 py-1 text-xs font-medium text-muted"
                        }
                      >
                        {c.is_active ? "Active" : "Inactive"}
                      </button>
                    </form>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <form action={deleteDiscountAction}>
                      <input type="hidden" name="id" value={c.id} />
                      <button type="submit" aria-label="Delete code" className="rounded-full p-2 text-muted hover:bg-brown/5 hover:text-brown">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </form>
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
