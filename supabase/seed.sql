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
