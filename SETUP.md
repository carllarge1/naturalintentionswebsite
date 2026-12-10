# Natural Intentions Soap — Setup Guide

This document explains how to stand up the project locally and which external
services need configuring. It is kept current as each build phase lands.

> **Security note:** You will create accounts and paste secret keys into
> `.env.local`. Never commit that file, never share the `SUPABASE_SERVICE_ROLE_KEY`
> or `STRIPE_SECRET_KEY`, and keep Stripe in **test mode** until everything is
> verified end-to-end.

---

## 1. Tech stack

| Concern            | Technology                                |
| ------------------ | ----------------------------------------- |
| Framework          | Next.js 16 (App Router) + React 19 + TypeScript |
| Styling            | Tailwind CSS v4                           |
| Database / Auth    | Supabase (PostgreSQL, Auth, Storage, RLS) |
| Payments           | Stripe (Checkout + Billing for subscriptions) |
| Email              | Resend                                    |
| Hosting            | Railway                                   |

---

## 2. Run it locally

```bash
npm install
cp .env.example .env.local   # then fill in the values (sections below)
npm run dev
```

The app boots at http://localhost:3000. Before any keys are added it will render,
but sign-in, the shop data, checkout and email will not work until the services
below are configured.

---

## 3. Supabase

1. Create a project at https://supabase.com (choose a region close to Australia,
   e.g. Sydney).
2. **Project Settings → API** gives you:
   - `Project URL` → `NEXT_PUBLIC_SUPABASE_URL`
   - `anon public` key → `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `service_role` key → `SUPABASE_SERVICE_ROLE_KEY` (server-only, keep secret)
3. **Apply the database schema.** Open **SQL Editor**, paste the whole of
   `supabase/COMPLETE_SETUP.sql` (all migrations + starter categories) and run
   it once. **Already set up earlier?** Only paste the migrations added since —
   e.g. `supabase/migrations/0012_site_images.sql` (dashboard-editable site
   photos).
4. **Grant the owner admin.** Have Gina register a normal account on the site
   first (so her `auth.users` row exists), then in the SQL Editor run:
   ```sql
   select public.promote_to_admin('naturalintentions82@gmail.com');
   ```
   This is the **only** way to become an admin — customers can never self-promote.
5. **Auth → URL Configuration:**
   - Set **Site URL** to your `NEXT_PUBLIC_SITE_URL`
     (e.g. `http://localhost:3000` for dev, your domain for prod).
   - Add a **Redirect URL**: `<SITE_URL>/auth/callback`
     (e.g. `http://localhost:3000/auth/callback`). This is where confirmation,
     password-reset and magic-link emails return the user.
   - Keep **"Confirm email"** enabled so new accounts must verify their email.
   - (Optional) Set a minimum password length under **Auth → Policies**; the app
     already enforces 8+ characters with a letter and a number.
6. **Email:** Supabase sends auth emails out of the box (with a low free-tier
   rate limit). In the email phase we switch these to Resend with branded
   templates. Nothing else is needed to start testing sign-up now.

### What the schema gives you

- Every table has **Row Level Security** enabled.
- Customers can only read their own profile, orders, addresses and subscriptions.
- Products/categories/images are publicly readable **only when published**.
- Orders are **never** writable by customers — only trusted server code (service
  role) creates them, so prices and payment status cannot be tampered with.
- Order numbers are generated atomically on the server as `NISR-<year>-00001`.

---

## 4. Stripe (test mode first)

1. Create an account at https://stripe.com and stay in **Test mode**.
2. **Developers → API keys:**
   - Publishable key (`pk_test_...`) → `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY`
   - Secret key (`sk_test_...`) → `STRIPE_SECRET_KEY`
3. **Webhook.** The app finalises orders from Stripe webhooks (never from the
   browser), so this must be set up:
   - **Local testing:** install the Stripe CLI and run
     `stripe listen --forward-to localhost:3000/api/stripe/webhook`. It prints a
     signing secret (`whsec_...`) → `STRIPE_WEBHOOK_SECRET`.
   - **Production:** Stripe Dashboard → Developers → Webhooks → Add endpoint
     `https://<your-domain>/api/stripe/webhook`, listening for
     `checkout.session.completed`, `checkout.session.expired`,
     `customer.subscription.created`, `customer.subscription.updated`,
     `customer.subscription.deleted`,
     `invoice.paid`, and `invoice.payment_failed`. Copy its signing secret →
     `STRIPE_WEBHOOK_SECRET`.
   - **Subscriptions:** enable the **Customer Portal** (Settings → Billing →
     Customer portal → activate) so customers can manage/cancel and see billing
     history. Allow cancellations.
4. **Shipping rates.** Defaults are a $9.95 flat rate, free over $75 — change
   these in `src/lib/commerce/config.ts` to your real rates.
5. **Test it:** add a product (see admin below), add to cart, check out, and pay
   with Stripe's test card `4242 4242 4242 4242` (any future expiry/CVC). The
   order should appear under Admin → Orders and in the customer's account.

---

## 4a. Admin dashboard access

Only **one** account can open the dashboard — it requires the `admin` role in
the database **and** a matching `ADMIN_EMAIL` (defaults to
`naturalintentions82@gmail.com`).

1. Have Gina register that email as a normal account on the site.
2. In the Supabase SQL editor run:
   ```sql
   select public.promote_to_admin('naturalintentions82@gmail.com');
   ```
3. Sign in as her — a **Dashboard** link appears in the header (next to Contact),
   and `/admin` opens. Everyone else is redirected away, server-side.

---

## 5. Resend (email)

1. Create an account at https://resend.com.
2. **API Keys → Create** → `RESEND_API_KEY`.
3. You can send test email immediately from `onboarding@resend.dev`. To send from
   your own address, verify your domain under **Domains** and set
   `RESEND_FROM_EMAIL` accordingly.
4. The app sends: order confirmation, order status/shipping updates, a welcome
   email, contact-form notifications (to you) + acknowledgement (to the
   customer), newsletter double-opt-in confirmation, and subscription
   confirmation / failed-payment notices. All email is **best-effort** — if
   Resend is unset, the surrounding action (an order, a signup) still succeeds.

---

## 6. Railway (deployment)

Configured in the deployment phase. You will set all the same environment
variables in the Railway service, point `NEXT_PUBLIC_SITE_URL` at the Railway or
custom domain, and register the Stripe webhook against that public URL.

---

## 7. Environment variables reference

See `.env.example` for the full annotated list. Summary:

| Variable | Exposed to browser? | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_SITE_URL` | yes | Canonical site URL for links/redirects |
| `NEXT_PUBLIC_BUSINESS_EMAIL` | yes | Public contact address |
| `CONTACT_INBOX_EMAIL` | no | Where enquiries are delivered |
| `NEXT_PUBLIC_SUPABASE_URL` | yes | Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | yes | Public anon key (RLS-governed) |
| `SUPABASE_SERVICE_ROLE_KEY` | **no — secret** | Full DB access, server-only |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` | yes | Stripe client key |
| `STRIPE_SECRET_KEY` | **no — secret** | Stripe server key |
| `STRIPE_WEBHOOK_SECRET` | **no — secret** | Verifies webhook signatures |
| `RESEND_API_KEY` | **no — secret** | Email delivery |
| `RESEND_FROM_EMAIL` | no | Verified sender address |

---

## 8. Build status

See `PROJECT_STATUS.md` for what is complete and what is next.
