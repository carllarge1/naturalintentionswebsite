# Deployment Guide — Railway

This deploys the Next.js app to [Railway](https://railway.app). Supabase, Stripe
and Resend are managed services and stay where they are; Railway just hosts the
web app.

> Do a full pass of **SETUP.md** first (create Supabase/Stripe/Resend, run the
> migrations, promote the admin). This guide only covers hosting and go-live.

---

## 1. Push the project to GitHub

Railway deploys from a Git repo. Create a GitHub repo and push this project to it.

## 2. Create the Railway service

1. Railway → **New Project → Deploy from GitHub repo** → pick this repo.
2. Railway auto-detects Next.js (Nixpacks). `railway.json` already sets the build
   (`npm run build`), start (`npm run start`) and health check (`/api/health`).
3. Railway provides `PORT` automatically — `next start` uses it, no change needed.

## 3. Environment variables

In the Railway service → **Variables**, add everything from `.env.example` with
your **production** values. Critical ones:

| Variable | Notes |
| --- | --- |
| `NEXT_PUBLIC_SITE_URL` | Your public URL (Railway domain first, then your custom domain) |
| `NEXT_PUBLIC_SUPABASE_URL` / `NEXT_PUBLIC_SUPABASE_ANON_KEY` | From Supabase |
| `SUPABASE_SERVICE_ROLE_KEY` | **Secret** |
| `NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY` / `STRIPE_SECRET_KEY` | Use **live** keys only when ready |
| `STRIPE_WEBHOOK_SECRET` | From the **production** webhook endpoint (step 5) |
| `RESEND_API_KEY` / `RESEND_FROM_EMAIL` | Verified sending domain for production |
| `ADMIN_EMAIL` | `naturalintentions82@gmail.com` |
| `NEXT_PUBLIC_BUSINESS_EMAIL` / `CONTACT_INBOX_EMAIL` | Business email |

After the first deploy, Railway gives you a URL like
`https://natural-intentions-production.up.railway.app`. Set `NEXT_PUBLIC_SITE_URL`
to it (then redeploy), or go straight to your custom domain (step 6).

## 4. Supabase redirect URLs

Supabase → **Auth → URL Configuration**: set **Site URL** and add a **Redirect
URL** of `<SITE_URL>/auth/callback` for the production URL (and the custom domain).

## 5. Stripe webhook (production)

Stripe Dashboard → **Developers → Webhooks → Add endpoint**:

- URL: `<SITE_URL>/api/stripe/webhook`
- Events: `checkout.session.completed`, `checkout.session.expired`,
  `customer.subscription.created`, `customer.subscription.updated`,
  `customer.subscription.deleted`,
  `invoice.paid`, `invoice.payment_failed`
- Copy the signing secret → `STRIPE_WEBHOOK_SECRET` in Railway.

Also enable the **Customer Portal** (Billing → Customer portal) so subscribers can
manage/cancel.

## 6. Custom domain

1. Railway service → **Settings → Networking → Custom Domain** → add your domain.
2. Add the CNAME record Railway shows at your DNS provider. Railway provisions
   **HTTPS / SSL automatically**.
3. Update `NEXT_PUBLIC_SITE_URL` to the custom domain and redeploy.
4. Update the Supabase redirect URL, the Stripe webhook URL, and verify the
   Resend sending domain for the new domain.

> The app never hardcodes a domain — everything derives from
> `NEXT_PUBLIC_SITE_URL`, so switching domains is just an env change + redeploy.

## 7. Health & logs

- Health check: `GET /api/health` → `{ "status": "ok" }` (Railway uses this).
- Logs: Railway service → **Deployments → Logs**. Webhook/email failures are
  logged there.

---

## Go-live checklist

- [ ] Migrations `0001`–`0011` applied to the production Supabase project
- [ ] Owner account registered and promoted (`promote_to_admin`)
- [ ] All env vars set in Railway (secrets not exposed)
- [ ] Supabase redirect URL points at production
- [ ] Stripe **live** keys in place and webhook endpoint added + verified
- [ ] Stripe Customer Portal enabled
- [ ] Resend domain verified; `RESEND_FROM_EMAIL` uses it
- [ ] At least one product added, test order placed end-to-end
- [ ] Legal pages reviewed and `[bracketed]` placeholders filled
- [ ] Business location added to About/Contact
- [ ] Switched Stripe out of test mode only after a successful test order
