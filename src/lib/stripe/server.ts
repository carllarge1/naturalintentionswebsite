import "server-only";
import Stripe from "stripe";
import { serverEnv, publicEnv } from "@/lib/env";

let client: Stripe | null = null;

/** Lazily-constructed Stripe client (throws a clear error if the key is unset). */
export function getStripe(): Stripe {
  if (!client) {
    client = new Stripe(serverEnv.stripeSecretKey(), {
      appInfo: { name: "Natural Intentions Soap" },
    });
  }
  return client;
}

export function isStripeConfigured(): boolean {
  return Boolean(
    process.env.STRIPE_SECRET_KEY && publicEnv.stripePublishableKey,
  );
}
