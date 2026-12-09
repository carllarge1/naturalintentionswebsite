# Project Status — Natural Intentions Soap

Phased build. Updated as each phase completes.

## ✅ Phase 1 — Foundation (current)

- [x] Next.js 16 + React 19 + TypeScript + Tailwind v4 scaffold
- [x] Core dependencies (Supabase, Stripe, Resend, UI utils)
- [x] Full PostgreSQL schema as ordered migrations (`supabase/migrations/`)
  - profiles, user_roles, product_categories, products, product_images,
    product_variants, shipping_addresses, discount_codes, orders, order_items,
    order_status_history, payments, subscriptions, subscription_items,
    newsletter_subscribers, contact_messages, product_reviews, wishlist_items,
    admin_activity_logs, order_number_counters
- [x] **Row Level Security on every table** + `is_admin()` gate
- [x] Server-side order-number generator (`NISR-<year>-00001`)
- [x] Single-admin model with deliberate `promote_to_admin()` (no self-promotion)
- [x] Supabase clients: browser / server / service-role (service key `server-only`)
- [x] Auth session middleware + `requireUser` / `requireAdmin` helpers
- [x] Supabase Storage bucket for images (public read, admin-only writes, MIME/size limits)
- [x] `.env.example` + `SETUP.md`
- [ ] Migrations executed against a real Supabase project *(needs your account)*

## ✅ Phase 2 — Design system & pages

- [x] Brand tokens (sage/cream/beige palette), Fraunces + Nunito Sans typography
- [x] UI primitives (Button, Container, Badge, Input, image placeholder)
- [x] Shared layout: sticky header + mobile nav, footer with newsletter
- [x] Homepage (hero, values, categories, featured empty-state, subscription band, about preview)
- [x] About page — Gina's story, "Established 2009", photo placeholders
- [x] Contact page with enquiry form (validation; Resend wiring in Phase 5)
- [x] Scam Awareness page
- [x] Legal/info shells: privacy, terms, shipping, returns, subscription-terms
- [x] Placeholder routes: shop, subscriptions, cart, account, sign-in
- [x] Production build passes (17 routes), Next 16 `proxy` convention adopted
- [ ] Business location + real photography (needed before publishing About/Contact)

## ✅ Phase 3 — Auth flows

- [x] Register, sign in, sign out (Supabase Auth, SSR cookies)
- [x] Email verification flow + `/auth/callback` code exchange
- [x] Forgot password + reset password (recovery session)
- [x] Strong password policy (zod, shared client/server), open-redirect guards
- [x] Polished two-column auth shell for all auth pages
- [x] Auth-aware header (Sign in ↔ account), protected-route redirects
- [x] Account area: layout + sidebar, overview (live order/sub counts),
      profile editing, sub-page placeholders (orders/subscriptions/addresses)
- [x] Rebrand to "Natural Intentions Soap" (dropped "Range") site-wide
- [x] Switched off Cache Components for the stable rendering model; build passes
- [ ] Live auth testing (needs a Supabase project + keys)

## ✅ Phase 4 — Shop & cart + design polish

- [x] Redesigned logo mark (refined sprig + badge) and wordmark
- [x] Global polish: grain texture, hover-lift, scroll-aware header, button depth
- [x] Product data layer (defensive queries): list, featured, by-slug, related, categories
- [x] Shop: search (full-text), category chips, sort, pagination, empty states
- [x] Product cards + Supabase image handling (next/image)
- [x] Product detail: gallery, variant selection, quantity, ingredients/weight, related
- [x] Out-of-stock / sold-out handling blocks purchase
- [x] Cart: localStorage context, cart page, header count badge, quantity/remove
- [x] Homepage wired to live featured products + categories (static fallback)
- [x] Build passes (26 routes), typecheck clean
- [ ] Live product/cart flow needs Supabase + products added via dashboard

## ✅ Phase 5 — Checkout & payments (Stripe)

- [x] Server-trusted pricing (cart re-priced from the DB; client prices ignored)
- [x] Pending order + Stripe Checkout Session, AU shipping (flat/free-over config)
- [x] Webhook `/api/stripe/webhook`: signature-verified, idempotent order
      fulfilment, payment record, status history, atomic stock decrement
- [x] Order confirmation page; cart cleared on success
- [x] Customer order history + tracking detail (`/account/orders`)
- [ ] Resend emails, newsletter double-opt-in, contact delivery (email phase)
- [ ] Live test needs Stripe test keys + webhook + a product

## ✅ Admin dashboard (built alongside Phase 5)

- [x] Locked to one account: `admin` role **and** `ADMIN_EMAIL`; Dashboard link
      appears in the header only for the owner; server-side gate on every route
- [x] Own chrome (sidebar), marketing header/footer hidden on `/admin`
- [x] Overview (revenue, orders, to-fulfil, customers, subs, low stock, recents)
- [x] Orders: list + filters + detail with status, tracking & internal notes
- [x] **Manage Marketplace**: product CRUD, image upload (Supabase Storage),
      variants, categories, publish/feature toggles, delete with confirm
- [x] Customers list + detail (order history, spend); newsletter list + CSV export
- [x] Subscriptions list (fills in with Phase 6)
- [x] Admin actions audited to `admin_activity_logs`

## ✅ Phase 6 — Subscriptions, emails, newsletter & contact

- [x] **Subscriptions (Stripe Billing):** build-a-box selector, recurring
      checkout, webhook sync (created/updated/deleted, invoice paid/failed),
      Customer Portal for manage/cancel/history, account subscriptions page
- [x] **Transactional emails (Resend):** branded templates + wiring for order
      confirmation, order status/shipping, welcome, contact, subscription
      confirmation & failed-payment (all best-effort, never block a flow)
- [x] **Newsletter double opt-in:** subscribe → confirm → unsubscribe, admin
      list + CSV export
- [x] **Contact form:** posts to `/api/contact`, stored + emailed to the owner
      with a customer acknowledgement, honeypot spam guard
- [x] Build passes (46 routes), typecheck clean
- [ ] Live test needs Supabase + Stripe (incl. Customer Portal enabled) + Resend

## ✅ Phase 7 — Discounts, reviews & wishlist

- [x] **Discount codes:** cart input, server-validated at checkout, applied as a
      Stripe coupon, redemption counted; admin create/toggle/delete
- [x] **Reviews & ratings:** star ratings on product pages, submit form with
      **verified-purchase** auto-approval (self-inserts can't self-approve, RLS
      enforced), average/summary display, admin moderation (approve/delete)
- [x] **Wishlist:** heart on product cards + product page, `/account/wishlist`,
      per-viewer provider backed by the DB under RLS

## ✅ Phase 8 — Deployment prep (Railway)

- [x] `/api/health` liveness probe
- [x] `railway.json` (Nixpacks build/start + health check), Node engine pinned
- [x] `DEPLOYMENT.md`: step-by-step Railway deploy, env, Supabase/Stripe/Resend
      wiring, custom domain + HTTPS, and a go-live checklist
- [x] No hardcoded domain — everything derives from `NEXT_PUBLIC_SITE_URL`
- [ ] Final end-to-end test pass once services are connected (Stripe test mode)

## ✅ Phase 9 — Hardening, tests, SEO & polish

- [x] **Security:** CSP + full security headers, rate limiting (checkout, contact,
      newsletter, discount, sign-in/up/reset), admin search sanitisation,
      `SECURITY.md` review
- [x] **Automated tests:** Vitest suite (17 tests) over pricing, discounts,
      shipping, order-status, stock and email rendering — `npm test`
- [x] **SEO:** `robots.txt`, dynamic `sitemap.xml`, web manifest, SVG icon,
      generated OG share image, Organization + Product JSON-LD
- [x] **UX:** branded 404 + error boundary, shop/product loading skeletons,
      recently-viewed products

## ✅ Phase 10 — "Botanical Editorial" visual overhaul + dashboard photos

- [x] New design language site-wide: Fraunces variable w/ true italics + optical
      sizing, deep forest/honey palette, arch imagery, botanical line art,
      scroll reveals, marquee, growing-underline links, dark footer
- [x] Every page restyled (home, about, shop, product, cart, subscriptions,
      checkout, auth, account, contact, legal, newsletter, 404/error, admin)
- [x] Fixed cascade-layer bug (base styles now in @layer base so utilities win)
- [x] **Dashboard-editable site photos:** Admin → Site photos (hero, Gina's
      portrait, About gallery ×3, process shot) + per-category tile photos —
      every image on the site is now managed from the admin
      (migration `0012_site_images.sql`, applied to the live DB)
- [x] Emails, favicon, manifest, OG image refreshed to the new palette
- [x] Build 56/56 pages · tsc clean · 17/17 tests pass

---

### Information still needed from you (collected as phases need them)

- **Business location** (suburb/town/region) — required before publishing the
  About and Contact pages. *(Phase 2.)*
- **Products, prices, ingredients, images** — added by Gina via the admin
  dashboard once Phase 7 lands.
- **Service keys** — Supabase, Stripe, Resend, Railway, added to `.env.local`.
- **Confirmed social media accounts** (if any) — for the footer and the Scam
  Awareness page. We will not claim accounts that are not confirmed.
