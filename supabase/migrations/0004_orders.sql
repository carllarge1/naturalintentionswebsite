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
