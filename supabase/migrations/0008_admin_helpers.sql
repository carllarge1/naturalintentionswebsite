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
