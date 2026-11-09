-- =============================================================================
-- 0001_init.sql
-- Extensions, enum types, and core helper functions / triggers.
-- =============================================================================

-- Extensions ------------------------------------------------------------------
create extension if not exists pgcrypto with schema extensions;      -- gen_random_uuid, crypto
create extension if not exists citext with schema extensions;        -- case-insensitive email

-- =============================================================================
-- Enumerated types
-- =============================================================================
do $$ begin
  create type public.user_role as enum ('customer', 'admin');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.order_status as enum (
    'awaiting_payment',
    'paid',
    'processing',
    'preparing_shipment',
    'dispatched',
    'delivered',
    'cancelled',
    'refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.payment_status as enum (
    'pending',
    'succeeded',
    'failed',
    'refunded',
    'partially_refunded'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.subscription_status as enum (
    'incomplete',
    'active',
    'past_due',
    'paused',
    'cancelled'
  );
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.discount_type as enum ('percentage', 'fixed_amount');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.contact_category as enum ('order', 'subscription', 'general');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.newsletter_status as enum ('pending', 'confirmed', 'unsubscribed');
exception when duplicate_object then null; end $$;

do $$ begin
  create type public.contact_status as enum ('new', 'read', 'replied', 'archived');
exception when duplicate_object then null; end $$;

-- =============================================================================
-- Helper: generic updated_at trigger
-- =============================================================================
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- =============================================================================
-- Helper: is_admin(uid)
-- SECURITY DEFINER so it can read user_roles without being blocked by RLS,
-- and without causing recursive policy evaluation. Used inside RLS policies.
-- =============================================================================
-- PL/pgSQL (not SQL) so the reference to user_roles — created in 0002 — is
-- resolved at run time rather than validated at creation time.
create or replace function public.is_admin(uid uuid default auth.uid())
returns boolean
language plpgsql
stable
security definer
set search_path = public
as $$
begin
  return exists (
    select 1
    from public.user_roles ur
    where ur.user_id = uid
      and ur.role = 'admin'
  );
end;
$$;

revoke all on function public.is_admin(uuid) from public;
grant execute on function public.is_admin(uuid) to authenticated, service_role;

-- =============================================================================
-- Order number generation
-- Format: NISR-<YEAR>-<5-digit zero-padded sequence>, e.g. NISR-2026-00001
-- Atomic per-year counter. Called server-side only (service role).
-- =============================================================================
create table if not exists public.order_number_counters (
  year        int primary key,
  last_value  int not null default 0
);

alter table public.order_number_counters enable row level security;
-- No policies => only service_role (which bypasses RLS) may touch it.

create or replace function public.next_order_number()
returns text
language plpgsql
security definer
set search_path = public
as $$
declare
  v_year int := extract(year from (now() at time zone 'utc'))::int;
  v_seq  int;
begin
  insert into public.order_number_counters (year, last_value)
  values (v_year, 1)
  on conflict (year)
  do update set last_value = order_number_counters.last_value + 1
  returning last_value into v_seq;

  return 'NISR-' || v_year::text || '-' || lpad(v_seq::text, 5, '0');
end;
$$;

revoke all on function public.next_order_number() from public;
grant execute on function public.next_order_number() to service_role;
