import { NextResponse } from "next/server";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient } from "@/lib/supabase/server";
import { getStripe, isStripeConfigured } from "@/lib/stripe/server";
import { priceCartItems } from "@/lib/commerce/pricing";
import { SHIP_COUNTRIES, CURRENCY } from "@/lib/commerce/config";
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
});

export async function POST(request: Request) {
  const rl = rateLimit(`sub-checkout:${clientIp(request)}`, 15, 60_000);
  if (!rl.ok) return tooMany(rl.retryAfter);

  if (!isStripeConfigured()) {
    return NextResponse.json({ error: "Subscriptions aren't configured yet." }, { status: 503 });
  }

  // Subscriptions require an account (so we can manage them).
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) {
    return NextResponse.json({ error: "Please sign in to subscribe." }, { status: 401 });
  }

  let parsed;
  try {
    parsed = bodySchema.parse(await request.json());
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const admin = createAdminClient();
  const { lines, subtotalCents, errors } = await priceCartItems(admin, parsed.items);
  if (errors.length > 0 || lines.length === 0) {
    return NextResponse.json({ error: errors[0] ?? "Your selection could not be processed." }, { status: 409 });
  }

  // Create a pending subscription record (finalised by the webhook).
  const { data: sub, error: subErr } = await admin
    .from("subscriptions")
    .insert({
      user_id: user.id,
      status: "incomplete",
      plan_name: "Monthly natural-care box",
      amount_cents: subtotalCents,
      currency: CURRENCY,
      billing_interval: "month",
    })
    .select("id")
    .single();
  if (subErr || !sub) {
    return NextResponse.json({ error: "Could not start subscription." }, { status: 500 });
  }

  await admin.from("subscription_items").insert(
    lines.map((l) => ({
      subscription_id: sub.id,
      product_id: l.productId,
      variant_id: l.variantId,
      product_name: l.name,
      variant_label: l.variantLabel,
      unit_price_cents: l.unitPriceCents,
      quantity: l.quantity,
    })),
  );

  const stripe = getStripe();
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    line_items: lines.map((l) => {
      const img = storageUrl(l.imagePath);
      return {
        quantity: l.quantity,
        price_data: {
          currency: CURRENCY,
          unit_amount: l.unitPriceCents,
          recurring: { interval: "month" as const },
          product_data: { name: l.name, images: img ? [img] : undefined },
        },
      };
    }),
    shipping_address_collection: { allowed_countries: [...SHIP_COUNTRIES] },
    customer_email: user.email ?? undefined,
    metadata: { subscription_db_id: sub.id, user_id: user.id },
    subscription_data: { metadata: { subscription_db_id: sub.id, user_id: user.id } },
    success_url: `${publicEnv.siteUrl}/account/subscriptions?subscribed=1`,
    cancel_url: `${publicEnv.siteUrl}/subscriptions`,
  });

  return NextResponse.json({ url: session.url });
}
