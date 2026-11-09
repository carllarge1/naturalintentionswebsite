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
