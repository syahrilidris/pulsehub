-- Bintang Finance: statement import
-- Only adds columns and a function, and replaces three reporting functions with
-- versions that leave transfers out.

alter table public.transactions
  -- Money moved between the user's own accounts. It changes balances but is neither
  -- income nor spending, so every report leaves it out.
  add column is_transfer boolean not null default false,
  -- Fingerprint of the statement row this came from. Null for transactions added by hand.
  add column import_key text check (char_length(import_key) between 1 and 64),
  add constraint transactions_user_import_key unique (user_id, import_key);

-- Saves the checked rows of one statement in a single transaction, so a failure leaves nothing behind.
-- Runs as the caller: RLS and the composite foreign keys still decide what they can touch.
create or replace function public.import_statement(
  p_rows            jsonb,
  p_account_id      uuid    default null,
  p_new_account     jsonb   default null,
  p_closing_balance numeric default null,
  p_closing_on      date    default null
)
returns jsonb
language plpgsql
security invoker
set search_path = ''
as $$
declare
  uid      uuid := (select auth.uid());
  acc      uuid := p_account_id;
  inserted int;
begin
  if uid is null then
    raise exception 'Not authenticated' using errcode = '28000';
  end if;
  if jsonb_typeof(p_rows) is distinct from 'array' or jsonb_array_length(p_rows) > 5000 then
    raise exception 'Invalid rows' using errcode = '22023';
  end if;

  if acc is null then
    insert into public.accounts (user_id, name, type, color)
    values (uid, p_new_account ->> 'name', p_new_account ->> 'type', coalesce(p_new_account ->> 'color', '#6366F1'))
    returning id into acc;
  elsif not exists (select 1 from public.accounts a where a.id = acc and a.user_id = uid) then
    raise exception 'Unknown account' using errcode = 'P0002';
  end if;

  insert into public.transactions
    (user_id, account_id, category_id, kind, amount, description, occurred_on, is_transfer, import_key)
  select uid, acc, case when r.is_transfer then null else r.category_id end,
         r.kind, r.amount, coalesce(r.description, ''), r.occurred_on, coalesce(r.is_transfer, false), r.import_key
  from jsonb_to_recordset(p_rows) as r (
    category_id uuid, kind text, amount numeric, description text,
    occurred_on date, is_transfer boolean, import_key text
  )
  on conflict (user_id, import_key) do nothing;
  get diagnostics inserted = row_count;

  -- Work back from the statement's closing balance to the opening balance that produces it.
  if p_closing_balance is not null and p_closing_on is not null then
    update public.accounts a
    set opening_balance = p_closing_balance - coalesce((
      select sum(case when t.kind = 'income' then t.amount else -t.amount end)
      from public.transactions t
      where t.account_id = acc and t.user_id = uid and t.occurred_on <= p_closing_on
    ), 0)
    where a.id = acc and a.user_id = uid;
  end if;

  return jsonb_build_object('account_id', acc, 'inserted', inserted);
end;
$$;

revoke execute on function public.import_statement(jsonb, uuid, jsonb, numeric, date) from public, anon;
grant execute on function public.import_statement(jsonb, uuid, jsonb, numeric, date) to authenticated;

-- Income, expense, net and savings rate per calendar month, without transfers.
create or replace function public.monthly_finance_summary(p_months int default 12)
returns table (
  month        date,
  income       numeric,
  expense      numeric,
  net          numeric,
  savings_rate numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  with months as (
    select generate_series(
      date_trunc('month', public.user_today()) - make_interval(months => greatest(least(p_months, 60), 1) - 1),
      date_trunc('month', public.user_today()),
      interval '1 month'
    )::date as month
  ),
  agg as (
    select
      date_trunc('month', t.occurred_on)::date as month,
      sum(t.amount) filter (where t.kind = 'income')  as income,
      sum(t.amount) filter (where t.kind = 'expense') as expense
    from public.transactions t
    where t.user_id = (select auth.uid()) and not t.is_transfer
    group by 1
  )
  select
    m.month,
    coalesce(a.income, 0)  as income,
    coalesce(a.expense, 0) as expense,
    coalesce(a.income, 0) - coalesce(a.expense, 0) as net,
    case when coalesce(a.income, 0) > 0
      then round((coalesce(a.income, 0) - coalesce(a.expense, 0)) / a.income * 100, 1)
      else 0 end as savings_rate
  from months m
  left join agg a using (month)
  order by m.month;
$$;

-- Spending in the current month per budgeted category, without transfers.
create or replace function public.budget_progress()
returns table (
  budget_id     uuid,
  category_id   uuid,
  category_name text,
  color         text,
  monthly_limit numeric,
  spent         numeric,
  pct           numeric
)
language sql
stable
security invoker
set search_path = ''
as $$
  select
    b.id,
    c.id,
    c.name,
    c.color,
    b.monthly_limit,
    coalesce(s.spent, 0) as spent,
    round(coalesce(s.spent, 0) / b.monthly_limit * 100, 1) as pct
  from public.budgets b
  join public.categories c on c.id = b.category_id
  left join lateral (
    select sum(t.amount) as spent
    from public.transactions t
    where t.category_id = b.category_id
      and t.kind = 'expense'
      and not t.is_transfer
      and t.occurred_on >= date_trunc('month', public.user_today())::date
      and t.occurred_on <= public.user_today()
  ) s on true
  where b.user_id = (select auth.uid())
  order by pct desc;
$$;

-- One row per day joining finance and wellness, without transfers.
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
    where t.user_id = (select auth.uid()) and t.occurred_on > b.today - b.n and not t.is_transfer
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
