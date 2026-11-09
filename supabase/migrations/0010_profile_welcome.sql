-- =============================================================================
-- 0010_profile_welcome.sql
-- Tracks whether a welcome email has been sent, so it's only ever sent once.
-- =============================================================================

alter table public.profiles
  add column if not exists welcomed_at timestamptz;
