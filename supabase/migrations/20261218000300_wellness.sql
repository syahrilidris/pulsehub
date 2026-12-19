-- PulseHub: wellness and habits

create table public.habits (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 60),
  icon            text not null default 'check' check (char_length(icon) <= 32),
  color           text not null default '#22C55E' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  target_per_week smallint not null default 7 check (target_per_week between 1 and 7),
  archived        boolean not null default false,
  created_at      timestamptz not null default now(),
  unique (id, user_id)
);

create table public.habit_logs (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  habit_id    uuid not null,
  logged_date date not null,
  created_at  timestamptz not null default now(),
  -- one log per habit per day: toggling is idempotent
  unique (habit_id, logged_date),
  foreign key (habit_id, user_id) references public.habits (id, user_id) on delete cascade
);

create table public.wellness_checkins (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  checkin_date date not null,
  mood         smallint not null check (mood between 1 and 10),
  energy       smallint not null check (energy between 1 and 10),
  sleep_hours  numeric(3, 1) not null check (sleep_hours between 0 and 24),
  water_ml     integer not null default 0 check (water_ml between 0 and 10000),
  note         text not null default '' check (char_length(note) <= 1000),
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  unique (user_id, checkin_date)
);

create table public.workouts (
  id           uuid primary key default gen_random_uuid(),
  user_id      uuid not null default auth.uid() references auth.users (id) on delete cascade,
  performed_on date not null,
  activity     text not null check (char_length(activity) between 1 and 40),
  duration_min smallint not null check (duration_min between 1 and 600),
  calories     integer check (calories between 0 and 10000),
  intensity    text not null default 'moderate' check (intensity in ('low', 'moderate', 'high')),
  notes        text not null default '' check (char_length(notes) <= 280),
  created_at   timestamptz not null default now()
);

create index habits_user_idx on public.habits (user_id);
create index habit_logs_user_date_idx on public.habit_logs (user_id, logged_date desc);
create index wellness_checkins_user_date_idx on public.wellness_checkins (user_id, checkin_date desc);
create index workouts_user_date_idx on public.workouts (user_id, performed_on desc);

create trigger wellness_checkins_touch before update on public.wellness_checkins
  for each row execute function pulsehub_private.touch_updated_at();

do $$
declare
  t text;
begin
  foreach t in array array['habits', 'habit_logs', 'wellness_checkins', 'workouts'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format(
      'create policy %I on public.%I for select to authenticated using ((select auth.uid()) = user_id)',
      t || '_select_own', t);
    execute format(
      'create policy %I on public.%I for insert to authenticated with check ((select auth.uid()) = user_id)',
      t || '_insert_own', t);
    execute format(
      'create policy %I on public.%I for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id)',
      t || '_update_own', t);
    execute format(
      'create policy %I on public.%I for delete to authenticated using ((select auth.uid()) = user_id)',
      t || '_delete_own', t);
  end loop;
end;
$$;

-- Current and longest streak of consecutive logged days per active habit.
-- The current streak counts back from today, or from yesterday when today is not logged yet.
create or replace function public.habit_streaks()
returns table (
  habit_id       uuid,
  current_streak int,
  longest_streak int,
  done_today     boolean
)
language sql
stable
security invoker
set search_path = ''
as $$
  with today as (select public.user_today() as d),
  logs as (
    select l.habit_id, l.logged_date,
           l.logged_date - (row_number() over (partition by l.habit_id order by l.logged_date))::int as grp
    from public.habit_logs l
    where l.user_id = (select auth.uid())
  ),
  islands as (
    select habit_id, min(logged_date) as start_d, max(logged_date) as end_d, count(*)::int as len
    from logs
    group by habit_id, grp
  )
  select
    h.id,
    coalesce((
      select i.len from islands i, today
      where i.habit_id = h.id and i.end_d >= today.d - 1
      order by i.end_d desc limit 1
    ), 0) as current_streak,
    coalesce((select max(i.len) from islands i where i.habit_id = h.id), 0) as longest_streak,
    exists (
      select 1 from public.habit_logs l, today
      where l.habit_id = h.id and l.logged_date = today.d
    ) as done_today
  from public.habits h
  where h.user_id = (select auth.uid()) and not h.archived;
$$;

-- Idempotent set: marks a habit done (or not done) for a date. Calling it twice with
-- the same arguments leaves the same state, so retries and double clicks are safe.
create or replace function public.set_habit_log(p_habit_id uuid, p_done boolean, p_date date default null)
returns boolean
language plpgsql
security invoker
set search_path = ''
as $$
declare
  d date := coalesce(p_date, public.user_today());
begin
  if p_done then
    insert into public.habit_logs (user_id, habit_id, logged_date)
    values ((select auth.uid()), p_habit_id, d)
    on conflict (habit_id, logged_date) do nothing;
  else
    delete from public.habit_logs
    where habit_id = p_habit_id and logged_date = d and user_id = (select auth.uid());
  end if;
  return p_done;
end;
$$;

revoke execute on function public.habit_streaks() from public, anon;
revoke execute on function public.set_habit_log(uuid, boolean, date) from public, anon;
grant execute on function public.habit_streaks() to authenticated;
grant execute on function public.set_habit_log(uuid, boolean, date) to authenticated;
