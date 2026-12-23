import "server-only";
import { getProfile } from "@/lib/auth";
import { addDays, todayIn, type RangeKey, RANGES } from "@/lib/utils";

/* ---------- shared ---------- */

export async function getQuickAddData() {
  const { supabase, profile } = await getProfile();
  const [accounts, categories, habits, streaks] = await Promise.all([
    supabase.from("accounts").select("id, name").eq("archived", false).order("created_at"),
    supabase.from("categories").select("id, name, kind").order("name"),
    supabase.from("habits").select("id, name").eq("archived", false).order("created_at"),
    supabase.rpc("habit_streaks"),
  ]);
  const doneToday = new Set((streaks.data ?? []).filter((s) => s.done_today).map((s) => s.habit_id));
  return {
    currency: profile.currency,
    today: todayIn(profile.timezone),
    accounts: accounts.data ?? [],
    categories: (categories.data ?? []) as { id: string; name: string; kind: "income" | "expense" }[],
    habits: (habits.data ?? []).map((h) => ({ ...h, doneToday: doneToday.has(h.id) })),
  };
}

/* ---------- overview ---------- */

export async function getOverview() {
  const { supabase, profile, email } = await getProfile();
  const today = todayIn(profile.timezone);

  const [balances, monthly, streaks, daily, recent, habits, txCount] = await Promise.all([
    supabase.from("account_balances").select("balance, archived"),
    supabase.rpc("monthly_finance_summary", { p_months: 2 }),
    supabase.rpc("habit_streaks"),
    supabase.rpc("daily_metrics", { p_days: 30 }),
    supabase
      .from("transactions")
      .select("id, kind, amount, description, occurred_on, category_id, is_transfer")
      .order("occurred_on", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(6),
    supabase.from("habits").select("id, name, color").eq("archived", false).order("created_at"),
    supabase.from("transactions").select("id", { count: "exact", head: true }),
  ]);

  const categoryIds = [...new Set((recent.data ?? []).map((t) => t.category_id).filter(Boolean))] as string[];
  const cats = categoryIds.length
    ? await supabase.from("categories").select("id, name, color").in("id", categoryIds)
    : { data: [] as { id: string; name: string; color: string }[] };
  const catMap = new Map((cats.data ?? []).map((c) => [c.id, c]));

  const netWorth = (balances.data ?? []).filter((b) => !b.archived).reduce((s, b) => s + Number(b.balance ?? 0), 0);
  const months = monthly.data ?? [];
  const thisMonth = months.at(-1);
  const lastMonth = months.at(-2);
  const series = daily.data ?? [];
  const last7 = series.slice(-7).filter((d) => d.sleep_hours !== null);
  const avgSleep7 = last7.length ? last7.reduce((s, d) => s + Number(d.sleep_hours), 0) / last7.length : null;
  const prev7 = series.slice(-14, -7).filter((d) => d.sleep_hours !== null);
  const avgSleepPrev7 = prev7.length ? prev7.reduce((s, d) => s + Number(d.sleep_hours), 0) / prev7.length : null;

  const streakMap = new Map((streaks.data ?? []).map((s) => [s.habit_id, s]));
  const habitList = (habits.data ?? []).map((h) => ({
    ...h,
    currentStreak: streakMap.get(h.id)?.current_streak ?? 0,
    doneToday: streakMap.get(h.id)?.done_today ?? false,
  }));
  const bestStreak = habitList.reduce((m, h) => Math.max(m, h.currentStreak), 0);
  const bestHabit = habitList.find((h) => h.currentStreak === bestStreak && bestStreak > 0);

  return {
    profile,
    email,
    today,
    isEmpty: (txCount.count ?? 0) === 0 && habitList.length === 0,
    canSeed: !profile.demo_seeded_at && (txCount.count ?? 0) === 0 && habitList.length === 0,
    kpis: {
      netWorth,
      cashflow: Number(thisMonth?.net ?? 0),
      cashflowPrev: Number(lastMonth?.net ?? 0),
      income: Number(thisMonth?.income ?? 0),
      expense: Number(thisMonth?.expense ?? 0),
      bestStreak,
      bestHabit: bestHabit?.name ?? null,
      avgSleep7,
      avgSleepPrev7,
    },
    trend: series.map((d) => ({
      day: d.day,
      expense: Number(d.expense),
      income: Number(d.income),
      mood: d.mood === null ? null : Number(d.mood),
      habitCompletion: d.habit_completion === null ? null : Number(d.habit_completion),
      sleep: d.sleep_hours === null ? null : Number(d.sleep_hours),
    })),
    recent: (recent.data ?? []).map((t) => ({
      ...t,
      amount: Number(t.amount),
      category: t.category_id ? catMap.get(t.category_id) ?? null : null,
    })),
    habits: habitList,
  };
}

/* ---------- finance ---------- */

export type TxFilters = {
  q?: string;
  kind?: "income" | "expense" | "transfer";
  category?: string;
  account?: string;
  from?: string;
  to?: string;
  page: number;
};

export const TX_PAGE_SIZE = 15;

const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function parseTxFilters(sp: Record<string, string | string[] | undefined>): TxFilters {
  const one = (k: string) => {
    const v = sp[k];
    return typeof v === "string" ? v : undefined;
  };
  const kind = one("kind");
  const page = Math.max(1, Math.min(1000, Number.parseInt(one("page") ?? "1", 10) || 1));
  const q = one("q")?.slice(0, 80);
  return {
    q: q || undefined,
    kind: kind === "income" || kind === "expense" || kind === "transfer" ? kind : undefined,
    category: one("category") && UUID_RE.test(one("category")!) ? one("category") : undefined,
    account: one("account") && UUID_RE.test(one("account")!) ? one("account") : undefined,
    from: one("from") && DATE_RE.test(one("from")!) ? one("from") : undefined,
    to: one("to") && DATE_RE.test(one("to")!) ? one("to") : undefined,
    page,
  };
}

export async function getFinance(filters: TxFilters) {
  const { supabase, profile } = await getProfile();

  let txQuery = supabase
    .from("transactions")
    .select("id, kind, amount, description, occurred_on, category_id, account_id, is_transfer", { count: "exact" })
    .order("occurred_on", { ascending: false })
    .order("created_at", { ascending: false })
    .range((filters.page - 1) * TX_PAGE_SIZE, filters.page * TX_PAGE_SIZE - 1);
  if (filters.kind === "transfer") txQuery = txQuery.eq("is_transfer", true);
  else if (filters.kind) txQuery = txQuery.eq("kind", filters.kind).eq("is_transfer", false);
  if (filters.category) txQuery = txQuery.eq("category_id", filters.category);
  if (filters.account) txQuery = txQuery.eq("account_id", filters.account);
  if (filters.from) txQuery = txQuery.gte("occurred_on", filters.from);
  if (filters.to) txQuery = txQuery.lte("occurred_on", filters.to);
  if (filters.q) {
    // escape LIKE wildcards so user input is matched literally
    const escaped = filters.q.replace(/[\\%_]/g, (m) => `\\${m}`);
    txQuery = txQuery.ilike("description", `%${escaped}%`);
  }

  const [accounts, categories, budgets, goals, monthly, tx] = await Promise.all([
    supabase.from("account_balances").select("*").eq("archived", false).order("balance", { ascending: false }),
    supabase.from("categories").select("id, name, kind, color").order("name"),
    supabase.rpc("budget_progress"),
    supabase.from("savings_goals").select("*").order("created_at"),
    supabase.rpc("monthly_finance_summary", { p_months: 6 }),
    txQuery,
  ]);

  const catMap = new Map((categories.data ?? []).map((c) => [c.id, c]));
  const accMap = new Map((accounts.data ?? []).map((a) => [a.id, a]));

  return {
    currency: profile.currency,
    today: todayIn(profile.timezone),
    accounts: (accounts.data ?? []).map((a) => ({
      id: a.id!,
      name: a.name!,
      type: a.type!,
      color: a.color!,
      balance: Number(a.balance ?? 0),
      transactionCount: a.transaction_count ?? 0,
    })),
    categories: (categories.data ?? []) as { id: string; name: string; kind: "income" | "expense"; color: string }[],
    budgets: (budgets.data ?? []).map((b) => ({ ...b, spent: Number(b.spent), monthly_limit: Number(b.monthly_limit), pct: Number(b.pct) })),
    goals: (goals.data ?? []).map((g) => ({ ...g, target_amount: Number(g.target_amount), current_amount: Number(g.current_amount) })),
    monthly: (monthly.data ?? []).map((m) => ({
      month: m.month,
      income: Number(m.income),
      expense: Number(m.expense),
      net: Number(m.net),
    })),
    transactions: (tx.data ?? []).map((t) => ({
      ...t,
      amount: Number(t.amount),
      category: t.category_id ? catMap.get(t.category_id) ?? null : null,
      account: accMap.get(t.account_id)?.name ?? "Unknown account",
    })),
    total: tx.count ?? 0,
  };
}

export async function getImportData() {
  const { supabase, profile } = await getProfile();
  const [accounts, categories] = await Promise.all([
    supabase.from("account_balances").select("id, name, transaction_count").eq("archived", false).order("name"),
    supabase.from("categories").select("id, name, kind").order("name"),
  ]);
  return {
    currency: profile.currency,
    accounts: (accounts.data ?? []).map((a) => ({ id: a.id, name: a.name, transactionCount: a.transaction_count })),
    categories: (categories.data ?? []) as { id: string; name: string; kind: "income" | "expense" }[],
  };
}

/* ---------- wellness ---------- */

export async function getWellness() {
  const { supabase, profile } = await getProfile();
  const today = todayIn(profile.timezone);
  const since = addDays(today, -55);

  const [habits, streaks, checkin, recentCheckins, workouts, logs] = await Promise.all([
    supabase.from("habits").select("id, name, color, target_per_week").eq("archived", false).order("created_at"),
    supabase.rpc("habit_streaks"),
    supabase.from("wellness_checkins").select("*").eq("checkin_date", today).maybeSingle(),
    supabase
      .from("wellness_checkins")
      .select("checkin_date, mood, energy, sleep_hours, water_ml")
      .gte("checkin_date", addDays(today, -13))
      .order("checkin_date"),
    supabase
      .from("workouts")
      .select("id, performed_on, activity, duration_min, calories, intensity")
      .gte("performed_on", since)
      .order("performed_on", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase.from("habit_logs").select("habit_id, logged_date").gte("logged_date", addDays(today, -6)),
  ]);

  const streakMap = new Map((streaks.data ?? []).map((s) => [s.habit_id, s]));
  const weekCounts = new Map<string, number>();
  for (const l of logs.data ?? []) weekCounts.set(l.habit_id, (weekCounts.get(l.habit_id) ?? 0) + 1);

  // minutes per ISO week (Monday start) for the last 8 weeks
  const weekly: { week: string; minutes: number; sessions: number }[] = [];
  const todayDate = new Date(`${today}T00:00:00Z`);
  const dow = (todayDate.getUTCDay() + 6) % 7;
  const thisMonday = addDays(today, -dow);
  for (let i = 7; i >= 0; i--) weekly.push({ week: addDays(thisMonday, -7 * i), minutes: 0, sessions: 0 });
  for (const w of workouts.data ?? []) {
    const bucket = weekly.findLast((b) => b.week <= w.performed_on);
    if (bucket) {
      bucket.minutes += w.duration_min;
      bucket.sessions += 1;
    }
  }

  return {
    today,
    habits: (habits.data ?? []).map((h) => ({
      ...h,
      doneToday: streakMap.get(h.id)?.done_today ?? false,
      currentStreak: streakMap.get(h.id)?.current_streak ?? 0,
      longestStreak: streakMap.get(h.id)?.longest_streak ?? 0,
      last7: weekCounts.get(h.id) ?? 0,
    })),
    checkin: checkin.data,
    recentCheckins: (recentCheckins.data ?? []).map((c) => ({ ...c, sleep_hours: Number(c.sleep_hours) })),
    workouts: (workouts.data ?? []).slice(0, 12),
    weekly,
  };
}

/* ---------- analytics ---------- */

export async function getAnalytics(range: RangeKey) {
  const { supabase, profile } = await getProfile();
  const days = RANGES[range];
  const today = todayIn(profile.timezone);
  const from = addDays(today, -(days - 1));

  const [daily, summary, expenses, categories, heat] = await Promise.all([
    supabase.rpc("daily_metrics", { p_days: days }),
    supabase.rpc("cross_domain_summary", { p_days: days }),
    supabase.from("transactions").select("amount, category_id").eq("kind", "expense").eq("is_transfer", false).gte("occurred_on", from),
    supabase.from("categories").select("id, name, color"),
    supabase.rpc("daily_metrics", { p_days: 91 }),
  ]);

  const catMap = new Map((categories.data ?? []).map((c) => [c.id, c]));
  const byCat = new Map<string, { name: string; color: string; value: number }>();
  for (const e of expenses.data ?? []) {
    const c = e.category_id ? catMap.get(e.category_id) : undefined;
    const key = c?.id ?? "uncategorised";
    const cur = byCat.get(key) ?? { name: c?.name ?? "Uncategorised", color: c?.color ?? "#94A3B8", value: 0 };
    cur.value += Number(e.amount);
    byCat.set(key, cur);
  }

  // Cumulative cashflow + rolling savings rate
  let cumulative = 0;
  let incomeAcc = 0;
  let expenseAcc = 0;
  const series = (daily.data ?? []).map((d) => {
    cumulative += Number(d.net);
    incomeAcc += Number(d.income);
    expenseAcc += Number(d.expense);
    return {
      day: d.day,
      income: Number(d.income),
      expense: Number(d.expense),
      cumulative: Math.round(cumulative * 100) / 100,
      savingsRate: incomeAcc > 0 ? Math.round(((incomeAcc - expenseAcc) / incomeAcc) * 1000) / 10 : null,
      mood: d.mood === null ? null : Number(d.mood),
      sleep: d.sleep_hours === null ? null : Number(d.sleep_hours),
      habitCompletion: d.habit_completion === null ? null : Number(d.habit_completion),
    };
  });

  const s = summary.data?.[0];
  return {
    currency: profile.currency,
    range,
    days,
    series,
    donut: [...byCat.values()].sort((a, b) => b.value - a.value).map((c) => ({ ...c, value: Math.round(c.value * 100) / 100 })),
    heatmap: (heat.data ?? []).map((d) => ({
      day: d.day,
      value: d.habit_completion === null ? null : Number(d.habit_completion),
      done: d.habits_done,
      total: d.habits_total,
    })),
    summary: {
      totalIncome: Number(s?.total_income ?? 0),
      totalExpense: Number(s?.total_expense ?? 0),
      savingsRate: Number(s?.savings_rate ?? 0),
      avgMood: s?.avg_mood ?? null,
      avgSleep: s?.avg_sleep ?? null,
      avgHabitCompletion: s?.avg_habit_completion ?? null,
      totalWorkoutMin: s?.total_workout_min ?? 0,
      corrSpendingMood: s?.corr_spending_mood ?? null,
      corrSleepHabits: s?.corr_sleep_habits ?? null,
      corrSleepMood: s?.corr_sleep_mood ?? null,
      spendLowMood: s?.avg_spend_low_mood_days ?? null,
      spendHighMood: s?.avg_spend_high_mood_days ?? null,
    },
  };
}
