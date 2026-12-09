-- ==========================================================================
-- Natural Intentions Soap — full database setup
-- Paste this entire file into the Supabase SQL Editor and run it ONCE.
-- ==========================================================================


-- >>> supabase/migrations/0001_init.sql
-- =============================================================================
-- 0001_init.sql
-- Extensions, enum types, and core helper functions / triggers.
-- =============================================================================

-- Extensions ------------------------------------------------------------------
create extension if not exists pgcrypto with schema extensions;      -- gen_random_uuid, crypto
create extension if not exists citext with schema extensions;        -- case-insensitive email

-- =============================================================================
-- Enumerated types
-- =============================================================================
do $$ begin
  create type public.user_role as enum ('customer', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum (
    'awaiting_payment',
    'paid',
    'processing',
    'preparing_shipment',
    'dispatched',
    'delivered',
    'cancelled',
    'refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum (
    'pending',
    'succeeded',
    'failed',
    'refunded',
    'partially_refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.subscription_status as enum (
    'incomplete',
    'active',
    'past_due',
    'paused',
    'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.discount_type as enum ('percentage', 'fixed_amount');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.contact_category as enum ('order', 'subscription', 'general');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.newsletter_status as enum ('pending', 'confirmed', 'unsubscribed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.contact_status as enum ('new', 'read', 'replied', 'archived');
exception when duplicate_object then null; end $$;

-- =============================================================================
-- Helper: generic updated_at trigger
-- =============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- Helper: is_admin(uid)
-- SECURITY DEFINER so it can read user_roles without being blocked by RLS,
-- and without causing recursive policy evaluation. Used inside RLS policies.
-- =============================================================================
-- PL/pgSQL (not SQL) so the reference to user_roles — created in 0002 — is
-- resolved at run time rather than validated at creation time.
create or replace function public.is_admin(uid uuid default auth.uid())
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return exists (
    select 1
    from public.user_roles ur
    where ur.user_id = uid
      and ur.role = 'admin'
  );
end;
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated, service_role;

-- =============================================================================
-- Order number generation
-- Format: NISR-<YEAR>-<5-digit zero-padded sequence>, e.g. NISR-2026-00001
-- Atomic per-year counter. Called server-side only (service role).
-- =============================================================================
create table if not exists public.order_number_counters (
  year        int primary key,
  last_value  int not null default 0
);

alter table public.order_number_counters enable row level security;
-- No policies => only service_role (which bypasses RLS) may touch it.

create or replace function public.next_order_number()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year int := extract(year from (now() at time zone 'utc'))::int;
  v_seq  int;
begin
  insert into public.order_number_counters (year, last_value)
  values (v_year, 1)
  on conflict (year)
  do update set last_value = order_number_counters.last_value + 1
  returning last_value into v_seq;

  return 'NISR-' || v_year::text || '-' || lpad(v_seq::text, 5, '0');
end;
$$;

revoke all on function public.next_order_number() from public;
grant execute on function public.next_order_number() to service_role;


-- >>> supabase/migrations/0002_profiles_roles.sql
-- =============================================================================
-- 0002_profiles_roles.sql
-- Customer profiles and the SEPARATE roles table (security-critical).
-- Role lives in its own table so a customer can never grant themselves admin
-- by editing their profile row.
-- =============================================================================

-- Profiles --------------------------------------------------------------------
create table if not exists public.profiles (
  id              uuid primary key references auth.users(id) on delete cascade,
  email           citext,
  full_name       text,
  phone           text,
  marketing_opt_in boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- Roles -----------------------------------------------------------------------
create table if not exists public.user_roles (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  role       public.user_role not null default 'customer',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_user_roles_updated_at
  before update on public.user_roles
  for each row execute function public.set_updated_at();

-- =============================================================================
-- New-user handler: create a profile + default CUSTOMER role on signup.
-- Admin is NEVER assigned here. Promotion to admin is a deliberate, manual
-- operation (see supabase/seed.sql / SETUP.md).
-- =============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name, marketing_opt_in)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data->>'full_name', new.raw_user_meta_data->>'name'),
    coalesce((new.raw_user_meta_data->>'marketing_opt_in')::boolean, false)
  )
  on conflict (id) do nothing;

  insert into public.user_roles (user_id, role)
  values (new.id, 'customer')
  on conflict (user_id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.profiles   enable row level security;
alter table public.user_roles enable row level security;

-- Profiles: a user sees and edits only their own row; admins see all.
create policy "profiles_select_own"
  on public.profiles for select
  using (id = auth.uid() or public.is_admin());

create policy "profiles_update_own"
  on public.profiles for update
  using (id = auth.uid())
  with check (id = auth.uid());

create policy "profiles_admin_all"
  on public.profiles for all
  using (public.is_admin())
  with check (public.is_admin());

-- user_roles: a user may READ their own role (to drive UI) but may NEVER
-- insert/update/delete it. Only admins (and the service role, which bypasses
-- RLS) can modify roles. This is the core anti-privilege-escalation control.
create policy "user_roles_select_own"
  on public.user_roles for select
  using (user_id = auth.uid() or public.is_admin());

create policy "user_roles_admin_write"
  on public.user_roles for all
  using (public.is_admin())
  with check (public.is_admin());


-- >>> supabase/migrations/0003_catalog.sql
-- =============================================================================
-- 0003_catalog.sql
-- Product catalogue: categories, products, images, variants.
-- Public can read only published/active rows. Only admins can write.
-- All prices are stored as INTEGER CENTS (AUD) to avoid float rounding.
-- =============================================================================

-- Categories ------------------------------------------------------------------
create table if not exists public.product_categories (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  image_path  text,
  position    int not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create trigger trg_categories_updated_at
  before update on public.product_categories
  for each row execute function public.set_updated_at();

-- Products --------------------------------------------------------------------
create table if not exists public.products (
  id                uuid primary key default gen_random_uuid(),
  name              text not null,
  slug              text not null unique,
  sku               text unique,
  short_description text,
  description       text,
  ingredients       text,
  price_cents       int not null check (price_cents >= 0),
  weight_grams      int check (weight_grams >= 0),
  category_id       uuid references public.product_categories(id) on delete set null,
  stock_quantity    int not null default 0 check (stock_quantity >= 0),
  track_inventory   boolean not null default true,
  is_featured       boolean not null default false,
  is_published      boolean not null default false,
  search_tsv        tsvector,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now()
);

create index if not exists idx_products_category on public.products(category_id);
create index if not exists idx_products_published on public.products(is_published);
create index if not exists idx_products_featured on public.products(is_featured) where is_featured;
create index if not exists idx_products_search on public.products using gin(search_tsv);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- Full-text search vector kept in sync via trigger.
create or replace function public.products_search_tsv()
returns trigger
language plpgsql
as $$
begin
  new.search_tsv :=
    setweight(to_tsvector('english', coalesce(new.name, '')), 'A') ||
    setweight(to_tsvector('english', coalesce(new.short_description, '')), 'B') ||
    setweight(to_tsvector('english', coalesce(new.description, '')), 'C') ||
    setweight(to_tsvector('english', coalesce(new.ingredients, '')), 'D');
  return new;
end;
$$;

create trigger trg_products_search_tsv
  before insert or update of name, short_description, description, ingredients
  on public.products
  for each row execute function public.products_search_tsv();

-- Product images --------------------------------------------------------------
create table if not exists public.product_images (
  id           uuid primary key default gen_random_uuid(),
  product_id   uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text     text,
  position     int not null default 0,
  is_primary   boolean not null default false,
  created_at   timestamptz not null default now()
);

create index if not exists idx_product_images_product on public.product_images(product_id);

-- Product variants (e.g. scent / size) ----------------------------------------
create table if not exists public.product_variants (
  id             uuid primary key default gen_random_uuid(),
  product_id     uuid not null references public.products(id) on delete cascade,
  name           text not null,           -- attribute label, e.g. "Scent"
  value          text not null,           -- attribute value, e.g. "Lavender"
  sku            text unique,
  price_cents    int check (price_cents >= 0),   -- null => inherit product price
  weight_grams   int check (weight_grams >= 0),  -- null => inherit product weight
  stock_quantity int not null default 0 check (stock_quantity >= 0),
  is_active      boolean not null default true,
  position       int not null default 0,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

create index if not exists idx_product_variants_product on public.product_variants(product_id);

create trigger trg_product_variants_updated_at
  before update on public.product_variants
  for each row execute function public.set_updated_at();

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.product_categories enable row level security;
alter table public.products           enable row level security;
alter table public.product_images     enable row level security;
alter table public.product_variants   enable row level security;

-- Categories: public read of active; admin full control.
create policy "categories_public_read"
  on public.product_categories for select
  using (is_active or public.is_admin());
create policy "categories_admin_all"
  on public.product_categories for all
  using (public.is_admin()) with check (public.is_admin());

-- Products: public read of published; admin full control.
create policy "products_public_read"
  on public.products for select
  using (is_published or public.is_admin());
create policy "products_admin_all"
  on public.products for all
  using (public.is_admin()) with check (public.is_admin());

-- Images: readable when their product is publicly readable; admin full control.
create policy "product_images_public_read"
  on public.product_images for select
  using (
    public.is_admin() or exists (
      select 1 from public.products p
      where p.id = product_images.product_id and p.is_published
    )
  );
create policy "product_images_admin_all"
  on public.product_images for all
  using (public.is_admin()) with check (public.is_admin());

-- Variants: readable when active and product is published; admin full control.
create policy "product_variants_public_read"
  on public.product_variants for select
  using (
    public.is_admin() or (
      is_active and exists (
        select 1 from public.products p
        where p.id = product_variants.product_id and p.is_published
      )
    )
  );
create policy "product_variants_admin_all"
  on public.product_variants for all
  using (public.is_admin()) with check (public.is_admin());


-- >>> supabase/migrations/0004_orders.sql
-- =============================================================================
-- 0004_orders.sql
-- Shipping addresses, discount codes, orders and their children.
--
-- SECURITY MODEL FOR ORDERS:
--   Customers can READ their own orders but can NEVER insert or update them.
--   Orders are created and mutated exclusively by trusted server code using
--   the service-role key (which bypasses RLS). This is what guarantees that
--   prices, totals and payment status cannot be tampered with from the client.
-- =============================================================================

-- Shipping addresses ----------------------------------------------------------
create table if not exists public.shipping_addresses (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  full_name   text not null,
  line1       text not null,
  line2       text,
  suburb      text not null,
  state       text not null,            -- AU state/territory
  postcode    text not null,
  country     text not null default 'AU',
  phone       text,
  is_default  boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);

create index if not exists idx_shipping_addresses_user on public.shipping_addresses(user_id);

create trigger trg_shipping_addresses_updated_at
  before update on public.shipping_addresses
  for each row execute function public.set_updated_at();

-- Discount codes --------------------------------------------------------------
create table if not exists public.discount_codes (
  id              uuid primary key default gen_random_uuid(),
  code            citext not null unique,
  description     text,
  discount_type   public.discount_type not null,
  value           int not null check (value >= 0),  -- percent (1-100) OR cents
  min_order_cents int not null default 0 check (min_order_cents >= 0),
  max_redemptions int,                               -- null => unlimited
  times_redeemed  int not null default 0 check (times_redeemed >= 0),
  starts_at       timestamptz,
  expires_at      timestamptz,
  is_active       boolean not null default true,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now()
);

create trigger trg_discount_codes_updated_at
  before update on public.discount_codes
  for each row execute function public.set_updated_at();

-- Orders ----------------------------------------------------------------------
create table if not exists public.orders (
  id                        uuid primary key default gen_random_uuid(),
  order_number              text not null unique,
  user_id                   uuid references auth.users(id) on delete set null,
  status                    public.order_status not null default 'awaiting_payment',
  payment_status            public.payment_status not null default 'pending',

  -- Money (integer cents, AUD). Computed and trusted server-side only.
  currency                  text not null default 'aud',
  subtotal_cents            int not null default 0 check (subtotal_cents >= 0),
  shipping_cents            int not null default 0 check (shipping_cents >= 0),
  discount_cents            int not null default 0 check (discount_cents >= 0),
  tax_cents                 int not null default 0 check (tax_cents >= 0),
  total_cents               int not null default 0 check (total_cents >= 0),
  discount_code             citext,

  -- Customer contact snapshot (supports guest checkout)
  customer_email            citext,
  customer_name             text,
  customer_phone            text,

  -- Shipping snapshot captured at purchase time
  shipping_address          jsonb,

  -- Stripe references
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id   text unique,

  -- Fulfilment
  tracking_number           text,
  carrier                   text,
  internal_notes            text,            -- admin only; never sent to client UI

  -- Lifecycle timestamps
  placed_at                 timestamptz not null default now(),
  paid_at                   timestamptz,
  dispatched_at             timestamptz,
  delivered_at              timestamptz,
  cancelled_at              timestamptz,
  created_at                timestamptz not null default now(),
  updated_at                timestamptz not null default now()
);

create index if not exists idx_orders_user on public.orders(user_id);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_orders_payment_status on public.orders(payment_status);
create index if not exists idx_orders_created on public.orders(created_at desc);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- Order items (line snapshots) ------------------------------------------------
create table if not exists public.order_items (
  id               uuid primary key default gen_random_uuid(),
  order_id         uuid not null references public.orders(id) on delete cascade,
  product_id       uuid references public.products(id) on delete set null,
  variant_id       uuid references public.product_variants(id) on delete set null,
  product_name     text not null,               -- snapshot
  variant_label    text,                         -- snapshot, e.g. "Scent: Lavender"
  sku              text,
  unit_price_cents int not null check (unit_price_cents >= 0),  -- snapshot
  quantity         int not null check (quantity > 0),
  line_total_cents int not null check (line_total_cents >= 0),
  weight_grams     int,
  created_at       timestamptz not null default now()
);

create index if not exists idx_order_items_order on public.order_items(order_id);

-- Order status history --------------------------------------------------------
create table if not exists public.order_status_history (
  id         uuid primary key default gen_random_uuid(),
  order_id   uuid not null references public.orders(id) on delete cascade,
  status     public.order_status not null,
  note       text,
  changed_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists idx_order_status_history_order on public.order_status_history(order_id);

-- Payments --------------------------------------------------------------------
create table if not exists public.payments (
  id                       uuid primary key default gen_random_uuid(),
  order_id                 uuid references public.orders(id) on delete set null,
  subscription_id          uuid,   -- FK added in 0005 after subscriptions exists
  stripe_payment_intent_id text,
  stripe_invoice_id        text,
  stripe_charge_id         text,
  amount_cents             int not null check (amount_cents >= 0),
  currency                 text not null default 'aud',
  status                   public.payment_status not null default 'pending',
  method                   text,
  raw                      jsonb,
  created_at               timestamptz not null default now()
);

create index if not exists idx_payments_order on public.payments(order_id);

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.shipping_addresses   enable row level security;
alter table public.discount_codes       enable row level security;
alter table public.orders               enable row level security;
alter table public.order_items          enable row level security;
alter table public.order_status_history enable row level security;
alter table public.payments             enable row level security;

-- Shipping addresses: user manages their own; admin can read all.
create policy "shipping_addresses_own_all"
  on public.shipping_addresses for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());
create policy "shipping_addresses_admin_read"
  on public.shipping_addresses for select
  using (public.is_admin());

-- Discount codes: admin only. Validation/redemption happens server-side with
-- the service role; codes are never listed to the public.
create policy "discount_codes_admin_all"
  on public.discount_codes for all
  using (public.is_admin()) with check (public.is_admin());

-- Orders: customers READ their own only; admins read/write all.
-- No customer INSERT/UPDATE policy exists => creation is server-only.
create policy "orders_select_own"
  on public.orders for select
  using (user_id = auth.uid() or public.is_admin());
create policy "orders_admin_all"
  on public.orders for all
  using (public.is_admin()) with check (public.is_admin());

-- Order items: visible if the parent order is visible to the user.
create policy "order_items_select_own"
  on public.order_items for select
  using (
    public.is_admin() or exists (
      select 1 from public.orders o
      where o.id = order_items.order_id and o.user_id = auth.uid()
    )
  );
create policy "order_items_admin_all"
  on public.order_items for all
  using (public.is_admin()) with check (public.is_admin());

-- Status history: visible with the parent order.
create policy "order_status_history_select_own"
  on public.order_status_history for select
  using (
    public.is_admin() or exists (
      select 1 from public.orders o
      where o.id = order_status_history.order_id and o.user_id = auth.uid()
    )
  );
create policy "order_status_history_admin_all"
  on public.order_status_history for all
  using (public.is_admin()) with check (public.is_admin());

-- Payments: visible with the parent order; admin full control.
create policy "payments_select_own"
  on public.payments for select
  using (
    public.is_admin() or exists (
      select 1 from public.orders o
      where o.id = payments.order_id and o.user_id = auth.uid()
    )
  );
create policy "payments_admin_all"
  on public.payments for all
  using (public.is_admin()) with check (public.is_admin());


-- >>> supabase/migrations/0005_subscriptions.sql
-- =============================================================================
-- 0005_subscriptions.sql
-- Recurring subscriptions (backed by Stripe Billing).
-- Mutated server-side via Stripe webhooks (service role). Customers read only.
-- =============================================================================

create table if not exists public.subscriptions (
  id                     uuid primary key default gen_random_uuid(),
  user_id                uuid not null references auth.users(id) on delete cascade,
  stripe_subscription_id text unique,
  stripe_customer_id     text,
  status                 public.subscription_status not null default 'incomplete',
  plan_name              text,
  amount_cents           int check (amount_cents >= 0),
  currency               text not null default 'aud',
  billing_interval       text not null default 'month',
  current_period_start   timestamptz,
  current_period_end     timestamptz,
  next_billing_at        timestamptz,
  cancel_at_period_end   boolean not null default false,
  shipping_address       jsonb,
  cancelled_at           timestamptz,
  created_at             timestamptz not null default now(),
  updated_at             timestamptz not null default now()
);

create index if not exists idx_subscriptions_user on public.subscriptions(user_id);
create index if not exists idx_subscriptions_status on public.subscriptions(status);

create trigger trg_subscriptions_updated_at
  before update on public.subscriptions
  for each row execute function public.set_updated_at();

create table if not exists public.subscription_items (
  id               uuid primary key default gen_random_uuid(),
  subscription_id  uuid not null references public.subscriptions(id) on delete cascade,
  product_id       uuid references public.products(id) on delete set null,
  variant_id       uuid references public.product_variants(id) on delete set null,
  product_name     text not null,            -- snapshot
  variant_label    text,
  unit_price_cents int not null check (unit_price_cents >= 0),
  quantity         int not null default 1 check (quantity > 0),
  created_at       timestamptz not null default now()
);

create index if not exists idx_subscription_items_sub on public.subscription_items(subscription_id);

-- Now that subscriptions exists, wire the payments.subscription_id FK.
alter table public.payments
  drop constraint if exists payments_subscription_id_fkey;
alter table public.payments
  add constraint payments_subscription_id_fkey
  foreign key (subscription_id) references public.subscriptions(id) on delete set null;

create index if not exists idx_payments_subscription on public.payments(subscription_id);

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.subscriptions      enable row level security;
alter table public.subscription_items enable row level security;

create policy "subscriptions_select_own"
  on public.subscriptions for select
  using (user_id = auth.uid() or public.is_admin());
create policy "subscriptions_admin_all"
  on public.subscriptions for all
  using (public.is_admin()) with check (public.is_admin());

create policy "subscription_items_select_own"
  on public.subscription_items for select
  using (
    public.is_admin() or exists (
      select 1 from public.subscriptions s
      where s.id = subscription_items.subscription_id and s.user_id = auth.uid()
    )
  );
create policy "subscription_items_admin_all"
  on public.subscription_items for all
  using (public.is_admin()) with check (public.is_admin());

-- Extend the payments "select own" policy to also cover subscription payments.
drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own"
  on public.payments for select
  using (
    public.is_admin()
    or exists (
      select 1 from public.orders o
      where o.id = payments.order_id and o.user_id = auth.uid()
    )
    or exists (
      select 1 from public.subscriptions s
      where s.id = payments.subscription_id and s.user_id = auth.uid()
    )
  );


-- >>> supabase/migrations/0006_engagement.sql
-- =============================================================================
-- 0006_engagement.sql
-- Newsletter, contact messages, reviews, wishlists, admin activity logs.
-- =============================================================================

-- Newsletter subscribers ------------------------------------------------------
create table if not exists public.newsletter_subscribers (
  id                 uuid primary key default gen_random_uuid(),
  email              citext not null unique,
  status             public.newsletter_status not null default 'pending',
  consent            boolean not null default false,
  confirmation_token text,
  source             text,
  confirmed_at       timestamptz,
  unsubscribed_at    timestamptz,
  created_at         timestamptz not null default now(),
  updated_at         timestamptz not null default now()
);

create trigger trg_newsletter_updated_at
  before update on public.newsletter_subscribers
  for each row execute function public.set_updated_at();

-- Contact messages ------------------------------------------------------------
create table if not exists public.contact_messages (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid references auth.users(id) on delete set null,
  name         text not null,
  email        citext not null,
  category     public.contact_category not null default 'general',
  subject      text,
  message      text not null,
  order_number text,
  status       public.contact_status not null default 'new',
  created_at   timestamptz not null default now()
);

create index if not exists idx_contact_messages_status on public.contact_messages(status);

-- Product reviews -------------------------------------------------------------
create table if not exists public.product_reviews (
  id          uuid primary key default gen_random_uuid(),
  product_id  uuid not null references public.products(id) on delete cascade,
  user_id     uuid not null references auth.users(id) on delete cascade,
  order_id    uuid references public.orders(id) on delete set null,
  rating      int not null check (rating between 1 and 5),
  title       text,
  body        text,
  is_approved boolean not null default false,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  unique (product_id, user_id)
);

create index if not exists idx_product_reviews_product on public.product_reviews(product_id);

create trigger trg_product_reviews_updated_at
  before update on public.product_reviews
  for each row execute function public.set_updated_at();

-- Wishlist --------------------------------------------------------------------
create table if not exists public.wishlist_items (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null references auth.users(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (user_id, product_id)
);

create index if not exists idx_wishlist_user on public.wishlist_items(user_id);

-- Admin activity log ----------------------------------------------------------
create table if not exists public.admin_activity_logs (
  id          uuid primary key default gen_random_uuid(),
  admin_id    uuid references auth.users(id) on delete set null,
  action      text not null,
  entity_type text,
  entity_id   text,
  details     jsonb,
  created_at  timestamptz not null default now()
);

create index if not exists idx_admin_logs_created on public.admin_activity_logs(created_at desc);

-- =============================================================================
-- Row Level Security
-- =============================================================================
alter table public.newsletter_subscribers enable row level security;
alter table public.contact_messages       enable row level security;
alter table public.product_reviews        enable row level security;
alter table public.wishlist_items         enable row level security;
alter table public.admin_activity_logs    enable row level security;

-- Newsletter: writes go through the server (service role). Admin reads all.
create policy "newsletter_admin_all"
  on public.newsletter_subscribers for all
  using (public.is_admin()) with check (public.is_admin());

-- Contact messages: created server-side (with spam checks); admin manages.
-- A signed-in user may read messages they submitted.
create policy "contact_select_own"
  on public.contact_messages for select
  using (public.is_admin() or (user_id is not null and user_id = auth.uid()));
create policy "contact_admin_all"
  on public.contact_messages for all
  using (public.is_admin()) with check (public.is_admin());

-- Reviews: public reads approved reviews; a user reads/writes their own;
-- admin moderates everything. (Server verifies purchase before approval.)
create policy "reviews_public_read_approved"
  on public.product_reviews for select
  using (is_approved or user_id = auth.uid() or public.is_admin());
-- Self-submitted reviews are always inserted UNAPPROVED; approval happens only
-- via the server action (verified purchase) or an admin.
create policy "reviews_insert_own"
  on public.product_reviews for insert
  with check (user_id = auth.uid() and is_approved = false);
create policy "reviews_update_own"
  on public.product_reviews for update
  using (user_id = auth.uid() and not is_approved)
  with check (user_id = auth.uid());
create policy "reviews_delete_own"
  on public.product_reviews for delete
  using (user_id = auth.uid());
create policy "reviews_admin_all"
  on public.product_reviews for all
  using (public.is_admin()) with check (public.is_admin());

-- Wishlist: fully private to the owner.
create policy "wishlist_own_all"
  on public.wishlist_items for all
  using (user_id = auth.uid())
  with check (user_id = auth.uid());

-- Admin activity logs: admins can read and append (entries are an audit trail).
create policy "admin_logs_admin_read"
  on public.admin_activity_logs for select
  using (public.is_admin());
create policy "admin_logs_admin_insert"
  on public.admin_activity_logs for insert
  with check (public.is_admin() and admin_id = auth.uid());


-- >>> supabase/migrations/0007_storage.sql
-- =============================================================================
-- 0007_storage.sql
-- Supabase Storage bucket for product & category images.
-- Public read (so the shop and emails can display images); admin-only writes.
-- File size and MIME type restricted at the bucket level for secure uploads.
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'product-images',
  'product-images',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

-- Anyone may read product images.
drop policy if exists "product_images_public_read" on storage.objects;
create policy "product_images_public_read"
  on storage.objects for select
  using (bucket_id = 'product-images');

-- Only admins may upload / modify / delete product images.
drop policy if exists "product_images_admin_insert" on storage.objects;
create policy "product_images_admin_insert"
  on storage.objects for insert
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_update" on storage.objects;
create policy "product_images_admin_update"
  on storage.objects for update
  using (bucket_id = 'product-images' and public.is_admin())
  with check (bucket_id = 'product-images' and public.is_admin());

drop policy if exists "product_images_admin_delete" on storage.objects;
create policy "product_images_admin_delete"
  on storage.objects for delete
  using (bucket_id = 'product-images' and public.is_admin());


-- >>> supabase/migrations/0008_admin_helpers.sql
-- =============================================================================
-- 0008_admin_helpers.sql
-- Deliberate, auditable way to grant the single business-owner admin account.
-- Run ONCE by the project owner (service role / SQL editor) after the owner
-- has registered their account. There is no self-service path to admin.
-- =============================================================================

create or replace function public.promote_to_admin(target_email text)
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_user_id uuid;
begin
  select id into v_user_id
  from auth.users
  where lower(email) = lower(target_email)
  limit 1;

  if v_user_id is null then
    return 'No user found with email ' || target_email ||
           '. Ask the owner to register first, then run this again.';
  end if;

  insert into public.user_roles (user_id, role)
  values (v_user_id, 'admin')
  on conflict (user_id) do update set role = 'admin', updated_at = now();

  insert into public.admin_activity_logs (admin_id, action, entity_type, entity_id, details)
  values (v_user_id, 'role.promote_to_admin', 'user', v_user_id::text,
          jsonb_build_object('email', target_email));

  return 'OK: ' || target_email || ' is now an administrator.';
end;
$$;

-- Only the service role may call this (never exposed to the browser / users).
revoke all on function public.promote_to_admin(text) from public;
grant execute on function public.promote_to_admin(text) to service_role;


-- >>> supabase/migrations/0009_stock.sql
-- =============================================================================
-- 0009_stock.sql
-- Atomic stock decrement helpers, called server-side (service role) after a
-- confirmed payment. Clamped at zero so stock can never go negative.
-- =============================================================================

create or replace function public.decrement_product_stock(p_id uuid, p_qty int)
returns void
language sql
security definer
set search_path = public
as $$
  update public.products
     set stock_quantity = greatest(0, stock_quantity - p_qty)
   where id = p_id and track_inventory = true;
$$;

create or replace function public.decrement_variant_stock(v_id uuid, p_qty int)
returns void
language sql
security definer
set search_path = public
as $$
  update public.product_variants
     set stock_quantity = greatest(0, stock_quantity - p_qty)
   where id = v_id;
$$;

revoke all on function public.decrement_product_stock(uuid, int) from public;
revoke all on function public.decrement_variant_stock(uuid, int) from public;
grant execute on function public.decrement_product_stock(uuid, int) to service_role;
grant execute on function public.decrement_variant_stock(uuid, int) to service_role;


-- >>> supabase/migrations/0010_profile_welcome.sql
-- =============================================================================
-- 0010_profile_welcome.sql
-- Tracks whether a welcome email has been sent, so it's only ever sent once.
-- =============================================================================

alter table public.profiles
  add column if not exists welcomed_at timestamptz;


-- >>> supabase/migrations/0011_discount_redeem.sql
-- =============================================================================
-- 0011_discount_redeem.sql
-- Atomically increments a discount code's redemption count after a paid order.
-- =============================================================================

create or replace function public.increment_discount_redemption(p_code citext)
returns void
language sql
security definer
set search_path = public
as $$
  update public.discount_codes
     set times_redeemed = times_redeemed + 1
   where code = p_code;
$$;

revoke all on function public.increment_discount_redemption(citext) from public;
grant execute on function public.increment_discount_redemption(citext) to service_role;


-- >>> supabase/migrations/0012_site_images.sql
-- =============================================================================
-- 0012_site_images.sql
-- Dashboard-editable marketing photos (hero shot, Gina's portrait, About-page
-- photos, …). Each row is a named slot; the slot registry lives in the app
-- (src/lib/site-images.ts). Images are stored in the existing public
-- `product-images` bucket under the `site/` prefix, so the storage policies
-- from 0007 (public read, admin-only write) already cover them.
-- =============================================================================

create table if not exists public.site_images (
  key          text primary key,
  storage_path text,
  alt_text     text,
  updated_at   timestamptz not null default now()
);

alter table public.site_images enable row level security;

-- Anyone may read (the storefront renders these); only admins may write.
drop policy if exists "site_images_public_read" on public.site_images;
create policy "site_images_public_read"
  on public.site_images for select
  using (true);

drop policy if exists "site_images_admin_write" on public.site_images;
create policy "site_images_admin_write"
  on public.site_images for all
  using (public.is_admin()) with check (public.is_admin());


-- >>> supabase/seed.sql (starter categories)
-- =============================================================================
-- seed.sql  (optional starter data)
-- Run with `supabase db reset` (local) or paste into the SQL editor.
--
-- This ONLY seeds a few generic, structural categories so the shop and admin
-- navigation are not empty. They are placeholders — Gina can rename, delete or
-- add categories in the "Manage Marketplace" dashboard. No products, no
-- ingredients, no claims are invented here.
-- =============================================================================

insert into public.product_categories (name, slug, description, position, is_active)
values
  ('Soaps',          'soaps',          'Handmade natural soap bars.',               1, true),
  ('Body & Skincare','body-skincare',  'Natural personal-care products.',           2, true),
  ('Gift Sets',      'gift-sets',      'Curated gift selections.',                  3, true),
  ('Subscriptions',  'subscriptions',  'Monthly recurring natural-care deliveries.',4, true)
on conflict (slug) do nothing;

-- -----------------------------------------------------------------------------
-- GRANT THE OWNER ADMIN (run manually after the owner registers):
--
--   select public.promote_to_admin('naturalintentions82@gmail.com');
--
-- Do NOT seed an admin automatically — admin must be granted deliberately.
-- -----------------------------------------------------------------------------
