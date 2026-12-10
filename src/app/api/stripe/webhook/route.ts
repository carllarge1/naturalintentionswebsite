import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { serverEnv, publicEnv } from "@/lib/env";
import { sendEmail } from "@/lib/email/resend";
import {
  orderConfirmationEmail,
  subscriptionConfirmationEmail,
  subscriptionPaymentFailedEmail,
} from "@/lib/email/templates";

// Stripe needs the raw, unparsed body to verify the signature.
export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ error: "Missing signature" }, { status: 400 });
  }

  let event: Stripe.Event;
  try {
    event = getStripe().webhooks.constructEvent(
      body,
      signature,
      serverEnv.stripeWebhookSecret(),
    );
  } catch (err) {
    console.error("Stripe webhook signature verification failed", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  try {
    switch (event.type) {
      case "checkout.session.completed": {
        const session = event.data.object as Stripe.Checkout.Session;
        if (session.mode === "subscription") await activateSubscription(session);
        else await fulfillOrder(session);
        break;
      }
      case "checkout.session.expired":
        await expireOrder(event.data.object as Stripe.Checkout.Session);
        break;
      case "customer.subscription.created":
      case "customer.subscription.updated":
      case "customer.subscription.deleted":
        await syncSubscription(event.data.object as Stripe.Subscription);
        break;
      case "invoice.paid":
        await recordSubscriptionInvoice(event.data.object as Stripe.Invoice, "succeeded");
        break;
      case "invoice.payment_failed":
        await handleSubscriptionPaymentFailed(event.data.object as Stripe.Invoice);
        break;
      default:
        break;
    }
  } catch (err) {
    console.error("Stripe webhook handler error", err);
    // 500 so Stripe retries.
    return NextResponse.json({ error: "Handler error" }, { status: 500 });
  }

  return NextResponse.json({ received: true });
}

async function fulfillOrder(session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.order_id;
  if (!orderId) return;

  const admin = createAdminClient();

  // Idempotency: skip if already fulfilled.
  const { data: order } = await admin
    .from("orders")
    .select("id, payment_status")
    .eq("id", orderId)
    .maybeSingle();
  if (!order || order.payment_status === "succeeded") return;

  const details = session.customer_details;
  const shipping = sessionShipping(session);
  const address = shipping?.address ?? details?.address ?? null;
  const paymentIntentId =
    typeof session.payment_intent === "string"
      ? session.payment_intent
      : (session.payment_intent?.id ?? null);
  const shippingCents = session.shipping_cost?.amount_total ?? null;

  await admin
    .from("orders")
    .update({
      status: "paid",
      payment_status: "succeeded",
      paid_at: new Date().toISOString(),
      customer_email: details?.email ?? null,
      customer_name: shipping?.name ?? details?.name ?? null,
      customer_phone: details?.phone ?? null,
      shipping_address: address ? (address as unknown as Record<string, unknown>) : null,
      stripe_payment_intent_id: paymentIntentId,
      ...(shippingCents !== null ? { shipping_cents: shippingCents } : {}),
      ...(session.amount_total !== null ? { total_cents: session.amount_total } : {}),
    })
    .eq("id", orderId);

  await admin.from("payments").insert({
    order_id: orderId,
    stripe_payment_intent_id: paymentIntentId,
    amount_cents: session.amount_total ?? 0,
    currency: session.currency ?? "aud",
    status: "succeeded",
    method: "card",
  });

  await admin.from("order_status_history").insert({
    order_id: orderId,
    status: "paid",
    note: "Payment received via Stripe.",
  });

  // Decrement stock for each line (atomic, clamped at zero).
  const { data: items } = await admin
    .from("order_items")
    .select("product_id, variant_id, product_name, variant_label, quantity, line_total_cents")
    .eq("order_id", orderId);

  for (const item of items ?? []) {
    if (item.variant_id) {
      await admin.rpc("decrement_variant_stock", {
        v_id: item.variant_id,
        p_qty: item.quantity,
      });
    }
    if (item.product_id) {
      await admin.rpc("decrement_product_stock", {
        p_id: item.product_id,
        p_qty: item.quantity,
      });
    }
  }

  // Send the order confirmation email (best-effort).
  const { data: fullOrder } = await admin
    .from("orders")
    .select("order_number, customer_email, subtotal_cents, shipping_cents, total_cents, discount_code")
    .eq("id", orderId)
    .maybeSingle();

  // Count the discount-code redemption (atomic).
  if (fullOrder?.discount_code) {
    await admin.rpc("increment_discount_redemption", { p_code: fullOrder.discount_code });
  }

  if (fullOrder?.customer_email) {
    const email = orderConfirmationEmail({
      orderNumber: fullOrder.order_number,
      items: (items ?? []).map((i) => ({
        name: i.product_name,
        variantLabel: i.variant_label,
        quantity: i.quantity,
        lineTotalCents: i.line_total_cents,
      })),
      subtotalCents: fullOrder.subtotal_cents,
      shippingCents: fullOrder.shipping_cents,
      totalCents: fullOrder.total_cents,
      orderUrl: `${publicEnv.siteUrl}/account/orders`,
    });
    await sendEmail({ to: fullOrder.customer_email, ...email });
  }
}

async function expireOrder(session: Stripe.Checkout.Session) {
  const orderId = session.metadata?.order_id;
  if (!orderId) return;
  const admin = createAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id, payment_status")
    .eq("id", orderId)
    .maybeSingle();
  if (!order || order.payment_status === "succeeded") return;

  await admin
    .from("orders")
    .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
    .eq("id", orderId);
}

/* ======================================================= Subscriptions ==== */

function mapSubStatus(s: Stripe.Subscription.Status): string {
  switch (s) {
    case "active":
    case "trialing":
      return "active";
    case "past_due":
    case "unpaid":
      return "past_due";
    case "canceled":
      return "cancelled";
    case "paused":
      return "paused";
    default:
      return "incomplete";
  }
}

function tsToIso(unix: number | null | undefined): string | null {
  return unix ? new Date(unix * 1000).toISOString() : null;
}

function readNum(obj: unknown, key: string): number | undefined {
  if (!obj || typeof obj !== "object") return undefined;
  const v = (obj as Record<string, unknown>)[key];
  return typeof v === "number" ? v : undefined;
}

type ShippingDetails = { name?: string | null; address?: Stripe.Address | null };

// Stripe API 2025-03-31 moved a Checkout Session's shipping details from
// `shipping_details` to `collected_information.shipping_details`. Read the new
// place first and keep the old one for endpoints pinned to an older version.
function sessionShipping(session: Stripe.Checkout.Session): ShippingDetails | null {
  const s = session as unknown as {
    collected_information?: { shipping_details?: ShippingDetails | null } | null;
    shipping_details?: ShippingDetails | null;
  };
  return s.collected_information?.shipping_details ?? s.shipping_details ?? null;
}

// The same API version moved `current_period_start/end` from the subscription
// onto each subscription item.
function subPeriod(
  sub: Stripe.Subscription,
  key: "current_period_start" | "current_period_end",
): number | undefined {
  return readNum(sub, key) ?? readNum(sub.items?.data?.[0], key);
}

function invoiceSubId(invoice: Stripe.Invoice): string | null {
  const direct = (invoice as unknown as { subscription?: string | { id: string } }).subscription;
  if (direct) return typeof direct === "string" ? direct : direct.id;
  const parent = (
    invoice as unknown as {
      parent?: { subscription_details?: { subscription?: string | { id: string } } };
    }
  ).parent;
  const ps = parent?.subscription_details?.subscription;
  if (ps) return typeof ps === "string" ? ps : ps.id;
  return null;
}

async function activateSubscription(session: Stripe.Checkout.Session) {
  const dbId = session.metadata?.subscription_db_id;
  if (!dbId) return;
  const admin = createAdminClient();

  const stripeSubId =
    typeof session.subscription === "string"
      ? session.subscription
      : (session.subscription?.id ?? null);
  const customerId =
    typeof session.customer === "string" ? session.customer : (session.customer?.id ?? null);
  const details = session.customer_details;
  const shipping = sessionShipping(session);
  const address = shipping?.address ?? details?.address ?? null;

  const { data: existing } = await admin
    .from("subscriptions")
    .select("status, amount_cents, stripe_subscription_id")
    .eq("id", dbId)
    .maybeSingle();

  await admin
    .from("subscriptions")
    .update({
      stripe_subscription_id: stripeSubId,
      stripe_customer_id: customerId,
      status: "active",
      shipping_address: address ? (address as unknown as Record<string, unknown>) : null,
    })
    .eq("id", dbId);

  // Only this handler sets stripe_subscription_id, so it marks a first activation.
  // (Status can't be used: customer.subscription.created may already have set it.)
  if (existing && !existing.stripe_subscription_id && details?.email) {
    const mail = subscriptionConfirmationEmail({
      amountCents: existing.amount_cents ?? 0,
      manageUrl: `${publicEnv.siteUrl}/account/subscriptions`,
    });
    await sendEmail({ to: details.email, ...mail });
  }
}

async function syncSubscription(sub: Stripe.Subscription) {
  const admin = createAdminClient();
  const dbId = sub.metadata?.subscription_db_id;
  const periodEnd = subPeriod(sub, "current_period_end");
  const periodStart = subPeriod(sub, "current_period_start");

  const patch: Record<string, unknown> = {
    status: mapSubStatus(sub.status),
    cancel_at_period_end: sub.cancel_at_period_end,
  };
  // Only overwrite the stored dates when the event carries them.
  if (periodStart !== undefined) patch.current_period_start = tsToIso(periodStart);
  if (periodEnd !== undefined) patch.current_period_end = tsToIso(periodEnd);
  // A subscription that is ending has no next billing date.
  const ending =
    sub.status === "canceled" || sub.status === "incomplete_expired" || sub.cancel_at_period_end;
  if (ending) patch.next_billing_at = null;
  else if (periodEnd !== undefined) patch.next_billing_at = tsToIso(periodEnd);
  if (sub.status === "canceled") patch.cancelled_at = new Date().toISOString();

  const target = admin.from("subscriptions").update(patch);
  if (dbId) await target.eq("id", dbId);
  else await target.eq("stripe_subscription_id", sub.id);
}

async function recordSubscriptionInvoice(
  invoice: Stripe.Invoice,
  status: "succeeded" | "failed",
) {
  const subId = invoiceSubId(invoice);
  if (!subId) return;
  const admin = createAdminClient();
  const { data: row } = await admin
    .from("subscriptions")
    .select("id")
    .eq("stripe_subscription_id", subId)
    .maybeSingle();
  if (!row) return;

  await admin.from("payments").insert({
    subscription_id: row.id,
    stripe_invoice_id: invoice.id,
    amount_cents: invoice.amount_paid ?? invoice.amount_due ?? 0,
    currency: invoice.currency ?? "aud",
    status,
    method: "card",
  });
}

async function handleSubscriptionPaymentFailed(invoice: Stripe.Invoice) {
  const subId = invoiceSubId(invoice);
  if (!subId) return;
  const admin = createAdminClient();
  const { data: row } = await admin
    .from("subscriptions")
    .select("id")
    .eq("stripe_subscription_id", subId)
    .maybeSingle();
  if (row) {
    await admin.from("subscriptions").update({ status: "past_due" }).eq("id", row.id);
  }
  const email = (invoice as unknown as { customer_email?: string | null }).customer_email;
  if (email) {
    const mail = subscriptionPaymentFailedEmail({
      manageUrl: `${publicEnv.siteUrl}/account/subscriptions`,
    });
    await sendEmail({ to: email, ...mail });
  }
}
