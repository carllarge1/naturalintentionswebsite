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
