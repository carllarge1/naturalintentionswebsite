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
