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
        className="group inline-flex items-center gap-1.5 text-sm font-medium text-sage-dark"
      >
        <ArrowLeft className="h-4 w-4 transition-transform duration-300 group-hover:-translate-x-1" />{" "}
        <span className="link-underline pb-0.5">All orders</span>
      </Link>

      <div className="rounded-[1.5rem] border border-line bg-surface p-6 sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="text-[0.68rem] font-semibold uppercase tracking-[0.32em] text-sage-dark">
              Order
            </p>
            <h2 className="mt-1.5 font-serif text-2xl text-forest">
              {order.order_number}
            </h2>
            <p className="mt-1 text-sm text-muted">
              Placed {formatDate(order.created_at)}
            </p>
          </div>
          <StatusBadge status={order.status as OrderStatus} />
        </div>

        {order.tracking_number && (
          <div className="mt-6 flex items-center gap-3 rounded-[1rem] border border-sage/30 bg-sage/10 px-4 py-3.5 text-sm text-sage-dark">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-sage/20">
              <Truck className="h-4 w-4" />
            </span>
            <span>
              Tracking: <strong className="font-semibold">{order.tracking_number}</strong>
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
              <li key={i} className="flex justify-between gap-4 py-3.5 text-sm">
                <span className="text-forest">
                  <span className="font-serif italic text-sage-dark">
                    {item.quantity} ×
                  </span>{" "}
                  {item.product_name}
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
          <div className="flex justify-between border-t border-line pt-3 text-forest">
            <dt className="font-medium">Total</dt>
            <dd className="font-serif text-lg leading-none">
              {formatPrice(order.total_cents)}
            </dd>
          </div>
        </dl>
      </div>

      {/* Shipping + timeline */}
      <div className="grid gap-6 sm:grid-cols-2">
        {address && (
          <div className="rounded-[1.5rem] border border-line bg-surface p-6">
            <h3 className="font-serif text-lg text-forest">Shipping address</h3>
            <address className="mt-3 border-t border-line pt-3 text-sm not-italic leading-relaxed text-muted">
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
          <div className="rounded-[1.5rem] border border-line bg-surface p-6">
            <h3 className="font-serif text-lg text-forest">Order history</h3>
            <ol className="relative mt-4 space-y-5 border-l border-line pl-5">
              {history.map((h, i) => (
                <li key={i} className="relative text-sm">
                  <span
                    aria-hidden="true"
                    className="absolute -left-[1.55rem] top-1 h-2.5 w-2.5 rounded-full bg-sage ring-4 ring-sage/15"
                  />
                  <p className="font-medium text-forest">
                    <StatusBadge status={h.status as OrderStatus} />
                  </p>
                  {h.note && (
                    <p className="mt-1 leading-relaxed text-muted">{h.note}</p>
                  )}
                  <p className="mt-0.5 text-xs text-muted">
                    {formatDate(h.created_at)}
                  </p>
                </li>
              ))}
            </ol>
          </div>
        )}
      </div>
    </div>
  );
}
