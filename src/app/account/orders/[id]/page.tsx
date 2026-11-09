import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Truck } from "lucide-react";
import { StatusBadge } from "@/components/orders/status-badge";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { formatDate, type OrderStatus } from "@/lib/orders";
import { formatPrice } from "@/lib/utils";

export const metadata: Metadata = { title: "Order details" };

type Address = {
  line1?: string;
  line2?: string;
  city?: string;
  state?: string;
  postal_code?: string;
  country?: string;
} | null;

export default async function OrderDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  await requireUser(`/account/orders/${id}`);
  const supabase = await createClient();

  const { data: order } = await supabase
    .from("orders")
    .select(
      "*, order_items(product_name, variant_label, quantity, unit_price_cents, line_total_cents), order_status_history(status, note, created_at)",
    )
    .eq("id", id)
    .maybeSingle();

  if (!order) notFound();

  const address = order.shipping_address as Address;
  const history = [...(order.order_status_history ?? [])].sort(
    (a, b) => +new Date(a.created_at) - +new Date(b.created_at),
  );

  return (
    <div className="space-y-6">
      <Link
        href="/account/orders"
        className="inline-flex items-center gap-1.5 text-sm text-sage-dark hover:underline"
      >
        <ArrowLeft className="h-4 w-4" /> All orders
      </Link>

      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-2xl">{order.order_number}</h2>
            <p className="text-sm text-muted">Placed {formatDate(order.created_at)}</p>
          </div>
          <StatusBadge status={order.status as OrderStatus} />
        </div>

        {order.tracking_number && (
          <div className="mt-5 flex items-center gap-2 rounded-xl border border-sage/30 bg-sage/10 p-3 text-sm text-sage-dark">
            <Truck className="h-4 w-4" />
            <span>
              Tracking: <strong>{order.tracking_number}</strong>
              {order.carrier ? ` · ${order.carrier}` : ""}
            </span>
          </div>
        )}

        {/* Items */}
        <ul className="mt-6 divide-y divide-line">
          {order.order_items.map(
            (
              item: {
                product_name: string;
                variant_label: string | null;
                quantity: number;
                line_total_cents: number;
              },
              i: number,
            ) => (
              <li key={i} className="flex justify-between gap-4 py-3 text-sm">
                <span className="text-forest">
                  {item.quantity} × {item.product_name}
                  {item.variant_label ? (
                    <span className="text-muted"> ({item.variant_label})</span>
                  ) : null}
                </span>
                <span className="font-medium text-forest">
                  {formatPrice(item.line_total_cents)}
                </span>
              </li>
            ),
          )}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between text-muted">
            <dt>Subtotal</dt>
            <dd>{formatPrice(order.subtotal_cents)}</dd>
          </div>
          <div className="flex justify-between text-muted">
            <dt>Shipping</dt>
            <dd>{order.shipping_cents === 0 ? "Free" : formatPrice(order.shipping_cents)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 font-medium text-forest">
            <dt>Total</dt>
            <dd>{formatPrice(order.total_cents)}</dd>
          </div>
        </dl>
      </div>

      {/* Shipping + timeline */}
      <div className="grid gap-6 sm:grid-cols-2">
        {address && (
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h3 className="font-serif text-lg">Shipping address</h3>
            <address className="mt-2 text-sm not-italic leading-relaxed text-muted">
              {order.customer_name && <>{order.customer_name}<br /></>}
              {address.line1}
              {address.line2 ? <>, {address.line2}</> : null}
              <br />
              {[address.city, address.state, address.postal_code]
                .filter(Boolean)
                .join(" ")}
              <br />
              {address.country}
            </address>
          </div>
        )}

        {history.length > 0 && (
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h3 className="font-serif text-lg">Order history</h3>
            <ol className="mt-3 space-y-3">
              {history.map((h, i) => (
                <li key={i} className="flex gap-3 text-sm">
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-sage-dark" />
                  <div>
                    <p className="font-medium text-forest">
                      <StatusBadge status={h.status as OrderStatus} />
                    </p>
                    {h.note && <p className="mt-0.5 text-muted">{h.note}</p>}
                    <p className="text-xs text-muted">{formatDate(h.created_at)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
