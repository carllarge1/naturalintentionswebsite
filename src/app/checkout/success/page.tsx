import type { Metadata } from "next";
import Link from "next/link";
import { CheckCircle2, Package } from "lucide-react";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { ClearCart } from "@/components/cart/clear-cart";
import { createAdminClient } from "@/lib/supabase/admin";
import { formatPrice, cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Order Confirmed" };

type OrderItem = {
  product_name: string;
  variant_label: string | null;
  quantity: number;
  line_total_cents: number;
};
type Order = {
  order_number: string;
  payment_status: string;
  subtotal_cents: number;
  shipping_cents: number;
  total_cents: number;
  customer_email: string | null;
  order_items: OrderItem[];
};

async function loadOrder(sessionId: string): Promise<Order | null> {
  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from("orders")
      .select(
        "order_number, payment_status, subtotal_cents, shipping_cents, total_cents, customer_email, order_items(product_name, variant_label, quantity, line_total_cents)",
      )
      .eq("stripe_checkout_session_id", sessionId)
      .maybeSingle();
    return (data as Order) ?? null;
  } catch {
    return null;
  }
}

export default async function CheckoutSuccessPage({
  searchParams,
}: {
  searchParams: Promise<{ session_id?: string }>;
}) {
  const { session_id } = await searchParams;
  const order = session_id ? await loadOrder(session_id) : null;

  return (
    <Container className="py-16">
      <ClearCart />
      <div className="mx-auto max-w-xl text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage/15 text-sage-dark">
          <CheckCircle2 className="h-8 w-8" />
        </span>
        <h1 className="mt-6 text-balance text-3xl sm:text-4xl">Thank you for your order</h1>

        {order ? (
          <>
            <p className="mt-3 text-muted">
              Your order{" "}
              <span className="font-medium text-forest">{order.order_number}</span>{" "}
              has been received.
              {order.customer_email
                ? ` A confirmation will be sent to ${order.customer_email}.`
                : ""}
            </p>
            {order.payment_status !== "succeeded" && (
              <p className="mx-auto mt-3 max-w-md rounded-xl border border-beige-dark bg-beige/40 p-3 text-sm text-brown">
                We&apos;re just confirming your payment — your order details will
                update shortly.
              </p>
            )}

            <div className="mt-8 rounded-2xl border border-line bg-surface p-6 text-left">
              <h2 className="flex items-center gap-2 font-serif text-lg">
                <Package className="h-4 w-4 text-sage-dark" /> Order summary
              </h2>
              <ul className="mt-4 divide-y divide-line">
                {order.order_items.map((item, i) => (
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
                ))}
              </ul>
              <dl className="mt-4 space-y-2 border-t border-line pt-4 text-sm">
                <Row label="Subtotal" value={formatPrice(order.subtotal_cents)} />
                <Row
                  label="Shipping"
                  value={
                    order.shipping_cents === 0
                      ? "Free"
                      : formatPrice(order.shipping_cents)
                  }
                />
                <div className="flex justify-between border-t border-line pt-2 font-medium text-forest">
                  <dt>Total</dt>
                  <dd>{formatPrice(order.total_cents)}</dd>
                </div>
              </dl>
            </div>
          </>
        ) : (
          <p className="mt-3 text-muted">
            Your payment was received. If you created an account, your order will
            appear in your account shortly.
          </p>
        )}

        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link href="/account/orders" className={cn(buttonVariants())}>
            View my orders
          </Link>
          <Link href="/shop" className={cn(buttonVariants({ variant: "outline" }))}>
            Continue shopping
          </Link>
        </div>
      </div>
    </Container>
  );
}

function Row({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between text-muted">
      <dt>{label}</dt>
      <dd>{value}</dd>
    </div>
  );
}
