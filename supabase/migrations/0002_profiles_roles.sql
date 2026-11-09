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
