-- PulseHub: personal finance
-- Composite foreign keys (child.user_id must equal parent.user_id) stop a user from
-- attaching rows to another user's account or category, even though FK checks bypass RLS.

create table public.accounts (
  id              uuid primary key default gen_random_uuid(),
  user_id         uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name            text not null check (char_length(name) between 1 and 60),
  type            text not null default 'checking'
                  check (type in ('checking', 'savings', 'credit', 'cash', 'investment', 'ewallet')),
  opening_balance numeric(14, 2) not null default 0,
  color           text not null default '#6366F1' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  archived        boolean not null default false,
  created_at      timestamptz not null default now(),
  updated_at      timestamptz not null default now(),
  unique (id, user_id)
);

create table public.categories (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name       text not null check (char_length(name) between 1 and 40),
  kind       text not null check (kind in ('income', 'expense')),
  color      text not null default '#94A3B8' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  icon       text not null default 'circle' check (char_length(icon) <= 32),
  created_at timestamptz not null default now(),
  unique (id, user_id),
  unique (user_id, name, kind)
);

create table public.transactions (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null default auth.uid() references auth.users (id) on delete cascade,
  account_id  uuid not null,
  category_id uuid,
  kind        text not null check (kind in ('income', 'expense')),
  amount      numeric(14, 2) not null check (amount > 0),
  description text not null default '' check (char_length(description) <= 140),
  occurred_on date not null default current_date,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now(),
  foreign key (account_id, user_id) references public.accounts (id, user_id) on delete cascade,
  foreign key (category_id, user_id) references public.categories (id, user_id) on delete set null (category_id)
);

create table public.budgets (
  id            uuid primary key default gen_random_uuid(),
  user_id       uuid not null default auth.uid() references auth.users (id) on delete cascade,
  category_id   uuid not null,
  monthly_limit numeric(14, 2) not null check (monthly_limit > 0),
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  unique (user_id, category_id),
  foreign key (category_id, user_id) references public.categories (id, user_id) on delete cascade
);

create table public.savings_goals (
  id             uuid primary key default gen_random_uuid(),
  user_id        uuid not null default auth.uid() references auth.users (id) on delete cascade,
  name           text not null check (char_length(name) between 1 and 60),
  target_amount  numeric(14, 2) not null check (target_amount > 0),
  current_amount numeric(14, 2) not null default 0 check (current_amount >= 0),
  target_date    date,
  color          text not null default '#22C55E' check (color ~ '^#[0-9A-Fa-f]{6}$'),
  created_at     timestamptz not null default now(),
  updated_at     timestamptz not null default now()
);

-- Indexes for RLS filters and the common queries
create index accounts_user_idx on public.accounts (user_id);
create index categories_user_idx on public.categories (user_id);
create index transactions_user_date_idx on public.transactions (user_id, occurred_on desc);
create index transactions_account_idx on public.transactions (account_id);
create index transactions_category_idx on public.transactions (category_id);
create index budgets_category_idx on public.budgets (category_id);
create index savings_goals_user_idx on public.savings_goals (user_id);

create trigger accounts_touch before update on public.accounts
  for each row execute function pulsehub_private.touch_updated_at();
create trigger transactions_touch before update on public.transactions
  for each row execute function pulsehub_private.touch_updated_at();
create trigger budgets_touch before update on public.budgets
  for each row execute function pulsehub_private.touch_updated_at();
create trigger savings_goals_touch before update on public.savings_goals
  for each row execute function pulsehub_private.touch_updated_at();

-- RLS: owner-only access on every finance table
do $$
declare
  t text;
begin
  foreach t in array array['accounts', 'categories', 'transactions', 'budgets', 'savings_goals'] loop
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

-- Current balance per account (opening balance + income - expenses). Runs with the
-- caller's privileges, so RLS on accounts and transactions still applies.
create view public.account_balances
with (security_invoker = true)
as
select
  a.id,
  a.user_id,
  a.name,
  a.type,
  a.color,
  a.archived,
  a.opening_balance,
  a.opening_balance
    + coalesce(sum(case when t.kind = 'income' then t.amount else -t.amount end), 0) as balance,
  count(t.id)::int as transaction_count
from public.accounts a
left join public.transactions t on t.account_id = a.id
group by a.id;

-- Income, expense, net and savings rate per calendar month.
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
    where t.user_id = (select auth.uid())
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

-- Spending in the current month per budgeted category.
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
      and t.occurred_on >= date_trunc('month', public.user_today())::date
      and t.occurred_on <= public.user_today()
  ) s on true
  where b.user_id = (select auth.uid())
  order by pct desc;
$$;

revoke execute on function public.monthly_finance_summary(int) from public, anon;
revoke execute on function public.budget_progress() from public, anon;
grant execute on function public.monthly_finance_summary(int) to authenticated;
grant execute on function public.budget_progress() to authenticated;
revoke all on public.account_balances from anon;
grant select on public.account_balances to authenticated;
