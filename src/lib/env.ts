/**
 * Centralised environment access.
 *
 * Secrets are read lazily (via functions that throw a clear error only when
 * actually used) so the app can still build and render UI before every key is
 * configured. NEXT_PUBLIC_* values are inlined by Next at build time.
 *
 * NEVER import server secrets into a Client Component. The service-role helpers
 * live in files marked `server-only`.
 */

function required(name: string, value: string | undefined): string {
  if (!value || value.length === 0) {
    throw new Error(
      `Missing required environment variable: ${name}. ` +
        `Add it to your .env.local (see .env.example).`,
    );
  }
  return value;
}

/** Public, browser-safe configuration. */
export const publicEnv = {
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ??
    "http://localhost:3000",
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? "",
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "",
  stripePublishableKey: process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY ?? "",
  businessEmail:
    process.env.NEXT_PUBLIC_BUSINESS_EMAIL ?? "naturalintentions82@gmail.com",
  businessName: "Natural Intentions Soap",
} as const;

/** Server-only secrets — call these inside server code only. */
export const serverEnv = {
  supabaseUrl: () =>
    required("NEXT_PUBLIC_SUPABASE_URL", process.env.NEXT_PUBLIC_SUPABASE_URL),
  supabaseAnonKey: () =>
    required(
      "NEXT_PUBLIC_SUPABASE_ANON_KEY",
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
    ),
  supabaseServiceRoleKey: () =>
    required(
      "SUPABASE_SERVICE_ROLE_KEY",
      process.env.SUPABASE_SERVICE_ROLE_KEY,
    ),
  stripeSecretKey: () =>
    required("STRIPE_SECRET_KEY", process.env.STRIPE_SECRET_KEY),
  stripeWebhookSecret: () =>
    required("STRIPE_WEBHOOK_SECRET", process.env.STRIPE_WEBHOOK_SECRET),
  resendApiKey: () => required("RESEND_API_KEY", process.env.RESEND_API_KEY),
  resendFromEmail: () =>
    process.env.RESEND_FROM_EMAIL ??
    "Natural Intentions Soap <onboarding@resend.dev>",
  contactInboxEmail: () =>
    process.env.CONTACT_INBOX_EMAIL ?? publicEnv.businessEmail,
  /**
   * The ONE email address allowed to access the admin dashboard. Admin access
   * requires BOTH the `admin` role in the database AND a matching email here,
   * so no other account can ever reach the dashboard.
   */
  adminEmail: () =>
    (process.env.ADMIN_EMAIL ?? "naturalintentions82@gmail.com").toLowerCase(),
} as const;
