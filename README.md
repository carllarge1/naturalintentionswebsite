# Natural Intentions Soap

A production e-commerce platform for a handmade natural soap & skincare business
(established 2009, based in Australia).

- **Storefront:** shop, search, product pages, cart, secure checkout
- **Accounts:** registration, email verification, order history, order tracking
- **Subscriptions:** monthly recurring deliveries via Stripe Billing
- **Admin dashboard:** orders, "Manage Marketplace" product management,
  customers, subscriptions, newsletter
- **Security-first:** Supabase Row Level Security on every table, server-side
  admin checks, server-trusted pricing, verified Stripe webhooks

## Stack

Next.js 16 · React 19 · TypeScript · Tailwind CSS v4 · Supabase · Stripe · Resend · Railway

## Getting started

```bash
npm install
cp .env.example .env.local   # fill in your keys
npm run dev
```

Full instructions: **[SETUP.md](./SETUP.md)**
Current progress and roadmap: **[PROJECT_STATUS.md](./PROJECT_STATUS.md)**
