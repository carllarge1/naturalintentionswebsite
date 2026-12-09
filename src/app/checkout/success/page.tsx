import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Package } from "lucide-react";
import { Container } from "@/components/ui/container";
import { buttonVariants } from "@/components/ui/button";
import { ClearCart } from "@/components/cart/clear-cart";
import { Flourish, SprigBranch } from "@/components/brand/botanicals";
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
    <div className="relative overflow-hidden">
      <div
        aria-hidden="true"
        className="absolute inset-0 -z-10"
        style={{
          background:
            "radial-gradient(55% 60% at 15% 0%, rgba(181,194,166,0.28), transparent 60%), radial-gradient(45% 55% at 88% 12%, rgba(232,222,202,0.5), transparent 55%)",
        }}
      />
      <SprigBranch className="pointer-events-none absolute -right-8 -top-10 w-36 rotate-[24deg] text-sage/20 sm:w-48" />
      <Container className="py-16 sm:py-20">
        <ClearCart />
        <div className="animate-fade-up mx-auto max-w-xl text-center">
          <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-sage/15 text-sage-dark ring-1 ring-sage/30 ring-offset-4 ring-offset-cream">
            <CheckCircle2 className="h-8 w-8" />
          </span>
          <Flourish className="mt-8" />
          <h1 className="mt-4 text-balance text-[2.4rem] leading-[1.06] sm:text-5xl">
            Thank you for your <em>order</em>
          </h1>

          {order ? (
            <>
              <p className="mt-5 text-pretty leading-relaxed text-muted">
                Your order{" "}
                <span className="font-medium text-forest">{order.order_number}</span>{" "}
                has been received.
                {order.customer_email
                  ? ` A confirmation will be sent to ${order.customer_email}.`
                  : ""}
              </p>
              {order.payment_status !== "succeeded" && (
                <p className="mx-auto mt-4 max-w-md rounded-xl border border-beige-dark bg-beige/40 p-3 text-sm text-brown">
                  We&apos;re just confirming your payment — your order details will
                  update shortly.
                </p>
              )}

              <div className="mt-10 rounded-[1.5rem] border border-line bg-surface p-6 text-left shadow-[var(--shadow-soft)] sm:p-8">
                <h2 className="flex items-center gap-2.5 font-serif text-xl text-forest">
                  <Package className="h-4 w-4 text-sage-dark" /> Order summary
                </h2>
                <ul className="mt-5 divide-y divide-line border-t border-line">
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
                <dl className="mt-4 space-y-2.5 border-t border-line pt-4 text-sm">
                  <Row label="Subtotal" value={formatPrice(order.subtotal_cents)} />
                  <Row
                    label="Shipping"
                    value={
                      order.shipping_cents === 0
                        ? "Free"
                        : formatPrice(order.shipping_cents)
                    }
                  />
                  <div className="flex items-baseline justify-between border-t border-line pt-3">
                    <dt className="font-medium text-forest">Total</dt>
                    <dd className="font-serif text-xl text-forest">
                      {formatPrice(order.total_cents)}
                    </dd>
                  </div>
                </dl>
              </div>
            </>
          ) : (
            <p className="mt-5 text-pretty leading-relaxed text-muted">
              Your payment was received. If you created an account, your order will
              appear in your account shortly.
            </p>
          )}

          <div className="mt-10 flex flex-wrap justify-center gap-3">
            <Link href="/account/orders" className={cn(buttonVariants())}>
              View my orders
              <ArrowRight className="h-4 w-4" />
            </Link>
            <Link href="/shop" className={cn(buttonVariants({ variant: "outline" }))}>
              Continue shopping
            </Link>
          </div>
        </div>
      </Container>
    </div>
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
