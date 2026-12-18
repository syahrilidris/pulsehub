-- PulseHub: profiles + shared helpers
-- Every table in PulseHub is owned by a row in auth.users and protected by RLS.

create schema if not exists pulsehub_private;
revoke all on schema pulsehub_private from public, anon, authenticated;

-- Keeps updated_at current on any table that has the column.
create or replace function pulsehub_private.touch_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

create table public.profiles (
  id             uuid primary key references auth.users (id) on delete cascade,
  full_name      text check (char_length(full_name) <= 120),
  currency       text not null default 'MYR'
                 check (currency in ('MYR', 'USD', 'SGD', 'EUR', 'GBP', 'IDR', 'AUD', 'JPY')),
  timezone       text not null default 'Asia/Kuala_Lumpur'
                 check (char_length(timezone) between 1 and 64),
  theme          text not null default 'dark' check (theme in ('dark', 'light', 'system')),
  demo_seeded_at timestamptz,
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

comment on table public.profiles is 'One row per auth user: display name, currency, timezone and theme.';

create trigger profiles_touch_updated_at
  before update on public.profiles
  for each row execute function pulsehub_private.touch_updated_at();

alter table public.profiles enable row level security;

create policy "profiles_select_own" on public.profiles
  for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_insert_own" on public.profiles
  for insert to authenticated with check ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);
create policy "profiles_delete_own" on public.profiles
  for delete to authenticated using ((select auth.uid()) = id);

-- The user's "today" in their own timezone. Falls back to UTC for unknown zones.
create or replace function public.user_today()
returns date
language plpgsql
stable
set search_path = ''
as $$
declare
  tz text;
begin
  select p.timezone into tz from public.profiles p where p.id = (select auth.uid());
  begin
    return (now() at time zone coalesce(tz, 'UTC'))::date;
  exception when others then
    return (now() at time zone 'UTC')::date;
  end;
end;
$$;

revoke execute on function public.user_today() from public, anon;
grant execute on function public.user_today() to authenticated;
