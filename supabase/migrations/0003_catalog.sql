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
