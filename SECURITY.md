# Security Overview

How the platform protects customer data, money and the admin account. This is a
summary of the controls in the codebase plus a review of the sensitive paths.

## Authentication & authorisation

- **Supabase Auth** with server-side session cookies (`@supabase/ssr`). Passwords
  are never seen or stored by the app.
- **Row Level Security (RLS) on every table.** Customers can only read/write
  their own profile, orders, addresses, subscriptions and wishlist.
- **Single admin.** The dashboard requires BOTH the `admin` role in the database
  AND a matching `ADMIN_EMAIL`. Enforced server-side in `requireAdmin()` on every
  `/admin` route and every admin action — not just hidden links or middleware.
- **No privilege escalation:** the role lives in a separate `user_roles` table;
  customers cannot edit it (RLS). Admin is granted only via `promote_to_admin()`.

## Money integrity

- **Server-trusted pricing.** At checkout the cart is re-priced from the database
  (`priceCartItems`); the client's prices are ignored entirely.
- **Discounts** are re-validated server-side (`validateDiscount`) and applied as a
  one-time Stripe coupon; redemption counts increment atomically on payment.
- **Orders are never writable by customers.** There is no customer INSERT/UPDATE
  RLS policy on `orders`; they are created only by trusted server code using the
  service-role key. Prices and payment status cannot be tampered with.
- **Stripe webhooks are signature-verified** (`constructEvent`) and **idempotent**
  (a fulfilled order is never processed twice). We never trust a client "payment
  success" message — only the webhook.
- **No card data** touches the app; Stripe Checkout (hosted) handles it.

## Secrets

- `SUPABASE_SERVICE_ROLE_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` and
  `RESEND_API_KEY` are server-only. The admin Supabase client is marked
  `import "server-only"`, so a build fails if it's ever pulled into client code.
- Only `NEXT_PUBLIC_*` values reach the browser.

## Application hardening

- **Security headers** (in `next.config.ts`): Content-Security-Policy,
  `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`,
  `Permissions-Policy`, and HSTS.
- **Rate limiting** (`src/lib/rate-limit.ts`) on checkout, subscription checkout,
  contact, newsletter, discount validation, and the sign-in / sign-up / reset
  actions (brute-force protection). Supabase Auth also rate-limits server-side.
- **Input validation** with Zod on every API route and action.
- **Open-redirect guards** on all `next`/redirect parameters (internal paths only).
- **XSS:** React escapes by default; email templates escape all user input.
- **Spam:** honeypot fields on contact and newsletter forms.
- **File uploads** are restricted by the Storage bucket to images ≤ 5 MB, and only
  admins can write to it (RLS).
- **Reviews** can't be self-approved: self-inserts are forced `is_approved = false`
  by RLS; approval only happens server-side after a verified-purchase check.
- **Admin search** input is stripped of PostgREST filter characters before use.

## Residual notes / future hardening

- **CSP uses `'unsafe-inline'`** for scripts/styles (no per-request nonce yet). A
  nonce-based CSP via middleware would be stronger.
- **Rate limiting is in-memory** (per instance). For multiple instances, back it
  with a shared store (e.g. Upstash Redis).
- Legal pages are drafts — have them professionally reviewed before launch.

## Reporting

Security concerns: naturalintentions82@gmail.com.
