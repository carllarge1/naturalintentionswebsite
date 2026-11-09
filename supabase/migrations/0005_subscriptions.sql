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
