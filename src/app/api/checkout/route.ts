import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe/server";
import { priceCartItems } from "@/lib/commerce/pricing";
import { validateDiscount } from "@/lib/commerce/discounts";
import { shippingForSubtotal, SHIP_COUNTRIES, CURRENCY } from "@/lib/commerce/config";
import { storageUrl } from "@/lib/images";
import { publicEnv } from "@/lib/env";
import { rateLimit, clientIp, tooMany } from "@/lib/rate-limit";

const bodySchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.string().uuid(),
        variantId: z.string().uuid().nullable(),
        quantity: z.number().int().positive().max(99),
      }),
    )
    .min(1)
    .max(50),
  discountCode: z.string().trim().max(64).optional(),
});

export async function POST(request: Request) {
  const rl = rateLimit(`checkout:${clientIp(request)}`, 15, 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  if (!isStripeConfigured()) {
    return NextResponse.json(
      { error: "Checkout isn't configured yet. Please try again later." },
      { status: 503 },
    );
  }

  let parsed;
  try {
    parsed = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const admin = createAdminClient();

  // Trusted server-side pricing — client prices are ignored.
  const { lines, subtotalCents, errors } = await priceCartItems(admin, parsed.items);
  if (errors.length > 0 || lines.length === 0) {
    return NextResponse.json(
      { error: errors[0] ?? "Your cart could not be processed.", errors },
      { status: 409 },
    );
  }

  // Server-validate any discount code (client value is never trusted).
  let discountCents = 0;
  let discountCodeApplied: string | null = null;
  if (parsed.discountCode) {
    const d = await validateDiscount(admin, parsed.discountCode, subtotalCents);
    if (d.ok) {
      discountCents = d.discountCents;
      discountCodeApplied = d.code ?? null;
    }
  }

  const shippingCents = shippingForSubtotal(subtotalCents);
  const totalCents = Math.max(0, subtotalCents - discountCents) + shippingCents;

  // Who is checking out (optional — guest checkout allowed).
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Create a pending order up front (finalised by the webhook on payment).
  const { data: orderNumber, error: numErr } = await admin.rpc("next_order_number");
  if (numErr || !orderNumber) {
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }

  const { data: order, error: orderErr } = await admin
    .from("orders")
    .insert({
      order_number: orderNumber,
      user_id: user?.id ?? null,
      status: "awaiting_payment",
      payment_status: "pending",
      currency: CURRENCY,
      subtotal_cents: subtotalCents,
      shipping_cents: shippingCents,
      discount_cents: discountCents,
      discount_code: discountCodeApplied,
      total_cents: totalCents,
      customer_email: user?.email ?? null,
    })
    .select("id")
    .single();

  if (orderErr || !order) {
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }

  const { error: itemsErr } = await admin.from("order_items").insert(
    lines.map((l) => ({
      order_id: order.id,
      product_id: l.productId,
      variant_id: l.variantId,
      product_name: l.name,
      variant_label: l.variantLabel,
      sku: l.sku,
      unit_price_cents: l.unitPriceCents,
      quantity: l.quantity,
      line_total_cents: l.lineTotalCents,
      weight_grams: l.weightGrams,
    })),
  );
  if (itemsErr) {
    return NextResponse.json({ error: "Could not start checkout." }, { status: 500 });
  }

  const stripe = getStripe();

  // Represent the discount as a one-time Stripe coupon so Stripe Checkout shows
  // and charges the reduced amount.
  let discounts: { coupon: string }[] | undefined;
  if (discountCents > 0 && discountCodeApplied) {
    const coupon = await stripe.coupons.create({
      amount_off: discountCents,
      currency: CURRENCY,
      duration: "once",
      name: discountCodeApplied,
    });
    discounts = [{ coupon: coupon.id }];
  }

  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    discounts,
    line_items: lines.map((l) => {
      const img = storageUrl(l.imagePath);
      return {
        quantity: l.quantity,
        price_data: {
          currency: CURRENCY,
          unit_amount: l.unitPriceCents,
          product_data: {
            name: l.name,
            description: l.variantLabel ?? undefined,
            images: img ? [img] : undefined,
          },
        },
      };
    }),
    shipping_address_collection: { allowed_countries: [...SHIP_COUNTRIES] },
    shipping_options: [
      {
        shipping_rate_data: {
          type: "fixed_amount",
          fixed_amount: { amount: shippingCents, currency: CURRENCY },
          display_name: shippingCents === 0 ? "Free shipping" : "Standard shipping (Australia)",
        },
      },
    ],
    phone_number_collection: { enabled: true },
    customer_email: user?.email ?? undefined,
    success_url: `${publicEnv.siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: `${publicEnv.siteUrl}/cart`,
    metadata: {
      order_id: order.id,
      order_number: orderNumber,
      ...(discountCodeApplied ? { discount_code: discountCodeApplied } : {}),
    },
    payment_intent_data: {
      metadata: { order_id: order.id, order_number: orderNumber },
    },
  });

  await admin
    .from("orders")
    .update({ stripe_checkout_session_id: session.id })
    .eq("id", order.id);

  return NextResponse.json({ url: session.url });
}
