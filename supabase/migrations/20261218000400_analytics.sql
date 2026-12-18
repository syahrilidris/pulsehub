-- PulseHub: unified analytics

create table public.analytics_events (
  id         bigint generated always as identity primary key,
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  module     text not null check (module in ('finance', 'wellness', 'analytics', 'system')),
  event_name text not null check (char_length(event_name) between 1 and 64),
  properties jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index analytics_events_user_created_idx on public.analytics_events (user_id, created_at desc);
create index analytics_events_user_module_idx on public.analytics_events (user_id, module, event_name);

alter table public.analytics_events enable row level security;

create policy "analytics_events_select_own" on public.analytics_events
  for select to authenticated using ((select auth.uid()) = user_id);
create policy "analytics_events_insert_own" on public.analytics_events
  for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "analytics_events_update_own" on public.analytics_events
  for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "analytics_events_delete_own" on public.analytics_events
  for delete to authenticated using ((select auth.uid()) = user_id);

-- One row per day for the last p_days days (including today), joining finance and wellness.
-- Days without a check-in have null mood/energy/sleep so averages and correlations skip them.
create or replace function public.daily_metrics(p_days int default 30)
returns table (
  day              date,
  income           numeric,
  expense          numeric,
  net              numeric,
  mood             numeric,
  energy           numeric,
  sleep_hours      numeric,
  water_ml         int,
  habits_done      int,
  habits_total     int,
  habit_completion numeric,
  workout_min      int
)
language sql
stable
security invoker
set search_path = ''
as $$
  with bounds as (
    select public.user_today() as today, greatest(least(p_days, 366), 1) as n
  ),
  days as (
    select generate_series(b.today - (b.n - 1), b.today, interval '1 day')::date as day
    from bounds b
  ),
  fin as (
    select t.occurred_on as day,
           sum(t.amount) filter (where t.kind = 'income')  as income,
           sum(t.amount) filter (where t.kind = 'expense') as expense
    from public.transactions t, bounds b
    where t.user_id = (select auth.uid()) and t.occurred_on > b.today - b.n
    group by 1
  ),
  hab as (
    select l.logged_date as day, count(*)::int as done
    from public.habit_logs l
    join public.habits h on h.id = l.habit_id and not h.archived
    cross join bounds b
    where l.user_id = (select auth.uid()) and l.logged_date > b.today - b.n
    group by 1
  ),
  active_habits as (
    select h.created_at::date as created_on
    from public.habits h
    where h.user_id = (select auth.uid()) and not h.archived
  ),
  wk as (
    select w.performed_on as day, sum(w.duration_min)::int as minutes
    from public.workouts w, bounds b
    where w.user_id = (select auth.uid()) and w.performed_on > b.today - b.n
    group by 1
  )
  select
    d.day,
    coalesce(f.income, 0),
    coalesce(f.expense, 0),
    coalesce(f.income, 0) - coalesce(f.expense, 0),
    c.mood::numeric,
    c.energy::numeric,
    c.sleep_hours,
    c.water_ml,
    coalesce(h.done, 0),
    ht.total,
    case when ht.total > 0 then round(coalesce(h.done, 0)::numeric / ht.total * 100, 1) end,
    coalesce(w.minutes, 0)
  from days d
  left join fin f on f.day = d.day
  left join hab h on h.day = d.day
  left join wk w on w.day = d.day
  left join public.wellness_checkins c
    on c.user_id = (select auth.uid()) and c.checkin_date = d.day
  cross join lateral (
    select count(*)::int as total from active_habits a where a.created_on <= d.day
  ) ht
  order by d.day;
$$;

-- Headline cross-domain numbers for a window: totals, averages and Pearson correlations.
create or replace function public.cross_domain_summary(p_days int default 30)
returns table (
  days                      int,
  total_income              numeric,
  total_expense             numeric,
  savings_rate              numeric,
  avg_mood                  numeric,
  avg_sleep                 numeric,
  avg_habit_completion      numeric,
  total_workout_min         int,
  corr_spending_mood        numeric,
  corr_sleep_habits         numeric,
  corr_sleep_mood           numeric,
  avg_spend_low_mood_days   numeric,
  avg_spend_high_mood_days  numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    count(*)::int,
    sum(m.income),
    sum(m.expense),
    case when sum(m.income) > 0
      then round((sum(m.income) - sum(m.expense)) / sum(m.income) * 100, 1) else 0 end,
    round(avg(m.mood), 2),
    round(avg(m.sleep_hours), 2),
    round(avg(m.habit_completion), 1),
    sum(m.workout_min)::int,
    round(corr(m.expense, m.mood)::numeric, 3),
    round(corr(m.sleep_hours, m.habit_completion)::numeric, 3),
    round(corr(m.sleep_hours, m.mood)::numeric, 3),
    round(avg(m.expense) filter (where m.mood <= 5), 2),
    round(avg(m.expense) filter (where m.mood >= 7), 2)
  from public.daily_metrics(p_days) m;
$$;

revoke execute on function public.daily_metrics(int) from public, anon;
revoke execute on function public.cross_domain_summary(int) from public, anon;
grant execute on function public.daily_metrics(int) to authenticated;
grant execute on function public.cross_domain_summary(int) to authenticated;
