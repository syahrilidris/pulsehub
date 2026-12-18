-- PulseHub: signup trigger and guarded demo-data seeding

-- Default categories every account starts with.
create or replace function private.ensure_default_categories(p_user uuid)
returns void
language sql
security definer
set search_path = ''
as $$
  insert into public.categories (user_id, name, kind, color, icon)
  values
    (p_user, 'Salary',        'income',  '#22C55E', 'briefcase'),
    (p_user, 'Freelance',     'income',  '#10B981', 'laptop'),
    (p_user, 'Interest',      'income',  '#14B8A6', 'percent'),
    (p_user, 'Housing',       'expense', '#6366F1', 'home'),
    (p_user, 'Groceries',     'expense', '#F59E0B', 'shopping-basket'),
    (p_user, 'Dining',        'expense', '#F97316', 'utensils'),
    (p_user, 'Transport',     'expense', '#0EA5E9', 'car'),
    (p_user, 'Utilities',     'expense', '#8B5CF6', 'zap'),
    (p_user, 'Subscriptions', 'expense', '#EC4899', 'repeat'),
    (p_user, 'Entertainment', 'expense', '#E11D48', 'film'),
    (p_user, 'Shopping',      'expense', '#D946EF', 'shopping-bag'),
    (p_user, 'Health',        'expense', '#84CC16', 'heart-pulse'),
    (p_user, 'Education',     'expense', '#06B6D4', 'graduation-cap')
  on conflict (user_id, name, kind) do nothing;
$$;

create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  meta jsonb := coalesce(new.raw_user_meta_data, '{}'::jsonb);
  cur  text  := upper(coalesce(meta ->> 'currency', 'MYR'));
begin
  if cur not in ('MYR', 'USD', 'SGD', 'EUR', 'GBP', 'IDR', 'AUD', 'JPY') then
    cur := 'MYR';
  end if;

  insert into public.profiles (id, full_name, currency, timezone)
  values (
    new.id,
    nullif(left(coalesce(meta ->> 'full_name', ''), 120), ''),
    cur,
    coalesce(nullif(meta ->> 'timezone', ''), 'Asia/Kuala_Lumpur')
  )
  on conflict (id) do nothing;

  perform private.ensure_default_categories(new.id);

  insert into public.accounts (user_id, name, type, opening_balance, color)
  values (new.id, 'Everyday Account', 'checking', 0, '#6366F1');

  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Deterministic pseudo-random number in [0, 1) from a text seed.
create or replace function private.prand(seed text)
returns double precision
language sql
immutable
set search_path = ''
as $$
  select ('x' || substr(md5(seed), 1, 8))::bit(32)::bigint / 4294967296.0;
$$;

-- Generates 90 days of realistic, deterministic sample data for one user.
-- Same user id + same "today" always yields the same rows.
create or replace function private.generate_demo_data(p_user uuid, p_today date)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  d          date;
  i          int;
  r          double precision;
  sleep      numeric;
  mood       int;
  energy     int;
  low_mood   boolean;
  acc_main   uuid;
  acc_save   uuid;
  acc_card   uuid;
  acc_wallet uuid;
  acc_inv    uuid;
  cat        jsonb;
  h          record;
  s          text := p_user::text;
begin
  perform private.ensure_default_categories(p_user);

  select coalesce(jsonb_object_agg(c.name, c.id), '{}'::jsonb) into cat
  from public.categories c where c.user_id = p_user;

  -- Accounts (reuse the signup account as the main checking account)
  select a.id into acc_main from public.accounts a
  where a.user_id = p_user and a.name = 'Everyday Account' limit 1;
  if acc_main is null then
    insert into public.accounts (user_id, name, type, opening_balance, color)
    values (p_user, 'Everyday Account', 'checking', 0, '#6366F1') returning id into acc_main;
  end if;
  update public.accounts set opening_balance = 4200 where id = acc_main;

  insert into public.accounts (user_id, name, type, opening_balance, color)
  values (p_user, 'High-Yield Savings', 'savings', 12000, '#22C55E') returning id into acc_save;
  insert into public.accounts (user_id, name, type, opening_balance, color)
  values (p_user, 'Rewards Credit Card', 'credit', 0, '#F43F5E') returning id into acc_card;
  insert into public.accounts (user_id, name, type, opening_balance, color)
  values (p_user, 'E-Wallet', 'ewallet', 900, '#0EA5E9') returning id into acc_wallet;
  insert into public.accounts (user_id, name, type, opening_balance, color)
  values (p_user, 'Investment Portfolio', 'investment', 25000, '#A855F7') returning id into acc_inv;

  -- Budgets
  insert into public.budgets (user_id, category_id, monthly_limit)
  select p_user, (cat ->> v.name)::uuid, v.amount
  from (values ('Groceries', 900), ('Dining', 600), ('Transport', 350),
               ('Entertainment', 250), ('Shopping', 400), ('Subscriptions', 80),
               ('Utilities', 260)) as v(name, amount)
  on conflict (user_id, category_id) do nothing;

  -- Savings goals
  insert into public.savings_goals (user_id, name, target_amount, current_amount, target_date, color)
  values
    (p_user, 'Emergency Fund', 15000, 9200, p_today + 180, '#22C55E'),
    (p_user, 'Japan Trip',      8000, 3150, p_today + 120, '#F59E0B'),
    (p_user, 'New Laptop',      6000, 4800, p_today + 45,  '#6366F1');

  -- Habits, created 90 days ago so completion rates cover the whole window
  insert into public.habits (user_id, name, icon, color, target_per_week, created_at)
  values
    (p_user, 'Drink 2L water',  'droplets', '#0EA5E9', 7, (p_today - 90)::timestamptz),
    (p_user, 'Meditate 10 min', 'brain',    '#A855F7', 7, (p_today - 90)::timestamptz),
    (p_user, 'Read 20 pages',   'book',     '#F59E0B', 5, (p_today - 90)::timestamptz),
    (p_user, 'Walk 8k steps',   'footprints','#22C55E', 6, (p_today - 90)::timestamptz),
    (p_user, 'No sugar',        'candy-off','#F43F5E', 5, (p_today - 90)::timestamptz);

  for i in 0..89 loop
    d := p_today - i;

    -- Sleep drives mood and energy; weekends sleep a little longer
    sleep := round((5.2 + private.prand(s || d || 'sleep') * 3.2
              + case when extract(isodow from d) in (6, 7) then 0.5 else 0 end)::numeric, 1);
    mood := least(10, greatest(1, round(2 + (sleep - 5) * 1.3 + private.prand(s || d || 'mood') * 3.5)::int));
    energy := least(10, greatest(1, round(1.5 + (sleep - 5) * 1.2 + private.prand(s || d || 'energy') * 4)::int));
    low_mood := mood <= 5;

    -- Wellness check-in on ~92% of days (today stays open for the user)
    if i > 0 and private.prand(s || d || 'checkin') < 0.92 then
      insert into public.wellness_checkins (user_id, checkin_date, mood, energy, sleep_hours, water_ml, note)
      values (
        p_user, d, mood, energy, sleep,
        (1200 + floor(private.prand(s || d || 'water') * 14) * 100)::int,
        case
          when mood >= 8 then 'Great day, felt focused and rested.'
          when mood <= 4 then 'Tired and a bit stressed today.'
          when private.prand(s || d || 'note') < 0.3 then 'Steady day.'
          else ''
        end
      );
    end if;

    -- Habit logs: better sleep makes each habit more likely
    for h in select hb.id, hb.name from public.habits hb where hb.user_id = p_user loop
      r := private.prand(s || d || h.id::text);
      if i > 0 and r < least(0.95, 0.25 + (sleep - 5) * 0.17) then
        insert into public.habit_logs (user_id, habit_id, logged_date)
        values (p_user, h.id, d) on conflict do nothing;
      end if;
    end loop;

    -- Workouts on ~55% of days
    r := private.prand(s || d || 'workout');
    if r < 0.55 then
      insert into public.workouts (user_id, performed_on, activity, duration_min, calories, intensity)
      values (
        p_user, d,
        (array['Running', 'Strength', 'Cycling', 'Yoga', 'HIIT', 'Swimming'])[1 + floor(r / 0.55 * 6)::int],
        (20 + floor(private.prand(s || d || 'wmin') * 9) * 5)::smallint,
        (150 + floor(private.prand(s || d || 'wcal') * 450))::int,
        (array['low', 'moderate', 'high'])[1 + floor(private.prand(s || d || 'wint') * 3)::int]
      );
    end if;

    -- Monthly income and fixed costs
    if extract(day from d) = 25 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_main, (cat ->> 'Salary')::uuid, 'income', 5800, 'Monthly salary', d);
    end if;
    if extract(day from d) = 15 and private.prand(s || d || 'free') < 0.8 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_main, (cat ->> 'Freelance')::uuid, 'income',
              round((600 + private.prand(s || d || 'freeamt') * 1400)::numeric, 0), 'Freelance design project', d);
    end if;
    if extract(day from d) = 28 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_save, (cat ->> 'Interest')::uuid, 'income', 38.50, 'Savings interest', d);
    end if;
    if extract(day from d) = 1 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_main, (cat ->> 'Housing')::uuid, 'expense', 1650, 'Rent', d);
    end if;
    if extract(day from d) = 5 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values
        (p_user, acc_main, (cat ->> 'Utilities')::uuid, 'expense',
         round((160 + private.prand(s || d || 'util') * 90)::numeric, 2), 'Electricity and water', d),
        (p_user, acc_card, (cat ->> 'Utilities')::uuid, 'expense', 129, 'Home internet', d);
    end if;
    if extract(day from d) = 8 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values
        (p_user, acc_card, (cat ->> 'Subscriptions')::uuid, 'expense', 17.90, 'Music streaming', d),
        (p_user, acc_card, (cat ->> 'Subscriptions')::uuid, 'expense', 32.00, 'Cloud storage and video', d);
    end if;
    if extract(day from d) = 20 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_main, (cat ->> 'Education')::uuid, 'expense', 59, 'Online course', d);
    end if;

    -- Variable spending; low-mood days lean toward dining and shopping
    if private.prand(s || d || 'groc') < 0.30 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_main, (cat ->> 'Groceries')::uuid, 'expense',
              round((55 + private.prand(s || d || 'grocamt') * 140)::numeric, 2), 'Weekly groceries', d);
    end if;
    if private.prand(s || d || 'dine') < (case when low_mood then 0.85 else 0.5 end) then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_main, (cat ->> 'Dining')::uuid, 'expense',
              round((12 + private.prand(s || d || 'dineamt') * case when low_mood then 70 else 38 end)::numeric, 2),
              (array['Lunch', 'Coffee', 'Dinner out', 'Food delivery'])[1 + floor(private.prand(s || d || 'dinek') * 4)::int], d);
    end if;
    if extract(isodow from d) between 1 and 5 and private.prand(s || d || 'trans') < 0.7 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_wallet, (cat ->> 'Transport')::uuid, 'expense',
              round((6 + private.prand(s || d || 'transamt') * 22)::numeric, 2),
              (array['Ride share', 'Train fare', 'Fuel', 'Parking'])[1 + floor(private.prand(s || d || 'transk') * 4)::int], d);
    end if;
    if extract(isodow from d) in (5, 6, 7) and private.prand(s || d || 'ent') < 0.4 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_card, (cat ->> 'Entertainment')::uuid, 'expense',
              round((25 + private.prand(s || d || 'entamt') * 70)::numeric, 2),
              (array['Cinema', 'Concert tickets', 'Bowling', 'Board game cafe'])[1 + floor(private.prand(s || d || 'entk') * 4)::int], d);
    end if;
    if private.prand(s || d || 'shop') < (case when low_mood then 0.3 else 0.08 end) then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_card, (cat ->> 'Shopping')::uuid, 'expense',
              round((40 + private.prand(s || d || 'shopamt') * 220)::numeric, 2),
              (array['Clothing', 'Home goods', 'Gadgets', 'Books'])[1 + floor(private.prand(s || d || 'shopk') * 4)::int], d);
    end if;
    if private.prand(s || d || 'health') < 0.05 then
      insert into public.transactions (user_id, account_id, category_id, kind, amount, description, occurred_on)
      values (p_user, acc_main, (cat ->> 'Health')::uuid, 'expense',
              round((30 + private.prand(s || d || 'healthamt') * 120)::numeric, 2), 'Pharmacy', d);
    end if;
  end loop;

  insert into public.analytics_events (user_id, module, event_name, properties)
  values (p_user, 'system', 'demo_data_seeded', jsonb_build_object('days', 90, 'today', p_today));
end;
$$;

-- Called by a signed-in user from onboarding. Seeds only once, and only into an
-- account that has no transactions or habits of its own yet.
create or replace function public.seed_demo_data()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  uid uuid := (select auth.uid());
  prof public.profiles;
begin
  if uid is null then
    raise exception 'Not authenticated' using errcode = '28000';
  end if;

  select * into prof from public.profiles where id = uid for update;
  if not found then
    raise exception 'Profile not found' using errcode = 'P0002';
  end if;
  if prof.demo_seeded_at is not null then
    return jsonb_build_object('seeded', false, 'reason', 'already_seeded');
  end if;
  if exists (select 1 from public.transactions where user_id = uid)
     or exists (select 1 from public.habits where user_id = uid) then
    return jsonb_build_object('seeded', false, 'reason', 'account_has_data');
  end if;

  perform private.generate_demo_data(uid, public.user_today());
  update public.profiles set demo_seeded_at = now() where id = uid;
  return jsonb_build_object('seeded', true);
end;
$$;

revoke execute on function private.ensure_default_categories(uuid) from public, anon, authenticated;
revoke execute on function private.handle_new_user() from public, anon, authenticated;
revoke execute on function private.generate_demo_data(uuid, date) from public, anon, authenticated;
revoke execute on function private.prand(text) from public, anon, authenticated;
revoke execute on function public.seed_demo_data() from public, anon;
grant execute on function public.seed_demo_data() to authenticated;
