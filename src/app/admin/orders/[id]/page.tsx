import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { StatusBadge } from "@/components/orders/status-badge";
import { StatusForm, TrackingForm, NotesForm } from "@/components/admin/order-forms";
import { createClient } from "@/lib/supabase/server";
import { formatDate, type OrderStatus } from "@/lib/orders";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Admin — Order" };

type Address = Record<string, string | undefined> | null;

export default async function AdminOrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select(
      "*, order_items(product_name, variant_label, sku, quantity, unit_price_cents, line_total_cents), order_status_history(status, note, created_at)",
    )
    .eq("id", id)
    .maybeSingle();

  if (!order) notFound();
  const address = order.shipping_address as Address;
  const history = [...(order.order_status_history ?? [])].sort(
    (a, b) => +new Date(b.created_at) - +new Date(a.created_at),
  );

  return (
    <div className="space-y-6">
      <Link href="/admin/orders" className="inline-flex items-center gap-1.5 text-sm text-sage-dark hover:underline">
        <ArrowLeft className="h-4 w-4" /> Orders
      </Link>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-forest">{order.order_number}</h1>
          <p className="text-sm text-muted">Placed {formatDate(order.created_at)}</p>
        </div>
        <StatusBadge status={order.status as OrderStatus} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
        {/* Left: details */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <h2 className="font-serif text-lg">Items</h2>
            <ul className="mt-3 divide-y divide-line">
              {order.order_items.map(
                (
                  it: {
                    product_name: string;
                    variant_label: string | null;
                    quantity: number;
                    line_total_cents: number;
                  },
                  i: number,
                ) => (
                  <li key={i} className="flex justify-between gap-4 py-3 text-sm">
                    <span className="text-forest">
                      {it.quantity} × {it.product_name}
                      {it.variant_label ? <span className="text-muted"> ({it.variant_label})</span> : null}
                    </span>
                    <span className="font-medium text-forest">{formatPrice(it.line_total_cents)}</span>
                  </li>
                ),
              )}
            </ul>
            <dl className="mt-3 space-y-1.5 border-t border-line pt-3 text-sm">
              <div className="flex justify-between text-muted">
                <dt>Subtotal</dt><dd>{formatPrice(order.subtotal_cents)}</dd>
              </div>
              <div className="flex justify-between text-muted">
                <dt>Shipping</dt><dd>{order.shipping_cents === 0 ? "Free" : formatPrice(order.shipping_cents)}</dd>
              </div>
              <div className="flex justify-between border-t border-line pt-1.5 font-medium text-forest">
                <dt>Total</dt><dd>{formatPrice(order.total_cents)}</dd>
              </div>
            </dl>
          </section>

          <section className="grid gap-4 sm:grid-cols-2">
            <div className="rounded-2xl border border-line bg-surface p-5">
              <h3 className="font-serif text-base">Customer</h3>
              <p className="mt-2 text-sm text-forest">{order.customer_name ?? "—"}</p>
              <p className="text-sm text-muted">{order.customer_email ?? "—"}</p>
              {order.customer_phone && <p className="text-sm text-muted">{order.customer_phone}</p>}
              <p className="mt-2 text-xs text-muted">
                Payment: {order.payment_status}
              </p>
            </div>
            <div className="rounded-2xl border border-line bg-surface p-5">
              <h3 className="font-serif text-base">Shipping to</h3>
              {address ? (
                <address className="mt-2 text-sm not-italic leading-relaxed text-muted">
                  {address.line1}
                  {address.line2 ? `, ${address.line2}` : ""}<br />
                  {[address.city, address.state, address.postal_code].filter(Boolean).join(" ")}<br />
                  {address.country}
                </address>
              ) : (
                <p className="mt-2 text-sm text-muted">No address captured.</p>
              )}
            </div>
          </section>

          {history.length > 0 && (
            <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
              <h3 className="font-serif text-base">History</h3>
              <ol className="mt-3 space-y-3">
                {history.map((h, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <StatusBadge status={h.status as OrderStatus} />
                    <div>
                      {h.note && <p className="text-muted">{h.note}</p>}
                      <p className="text-xs text-muted">{formatDate(h.created_at)}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </section>
          )}
        </div>

        {/* Right: actions */}
        <div className="space-y-6">
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <h3 className="font-serif text-base">Update status</h3>
            <div className="mt-3">
              <StatusForm orderId={order.id} current={order.status as OrderStatus} />
            </div>
          </section>
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <h3 className="font-serif text-base">Tracking</h3>
            <div className="mt-3">
              <TrackingForm
                orderId={order.id}
                trackingNumber={order.tracking_number ?? ""}
                carrier={order.carrier ?? ""}
              />
            </div>
          </section>
          <section className="rounded-2xl border border-line bg-surface p-5 sm:p-6">
            <h3 className="font-serif text-base">Internal notes</h3>
            <div className="mt-3">
              <NotesForm orderId={order.id} notes={order.internal_notes ?? ""} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
