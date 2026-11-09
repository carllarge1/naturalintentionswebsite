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
