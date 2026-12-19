"use client";

import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
  ZAxis,
} from "recharts";
import { useState } from "react";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";
import { C, ChartEmpty, DataTable, Legend, axisProps, dayTick, tooltipProps } from "./common";

const money = (currency: string) => (v: unknown) => formatMoney(Number(v), currency);
const moneyCompact = (currency: string) => (v: unknown) => formatMoney(Number(v), currency, true);

/* ---------- Overview: cross-module trend as two aligned small multiples ---------- */

type TrendPoint = { day: string; expense: number; mood: number | null; habitCompletion: number | null };

export function CrossModuleTrend({ data, currency }: { data: TrendPoint[]; currency: string }) {
  if (!data.length) return <ChartEmpty />;
  const wellness = data.map((d) => ({
    day: d.day,
    mood: d.mood === null ? null : d.mood * 10,
    habits: d.habitCompletion,
  }));
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-1 text-xs font-medium text-muted-foreground">Daily spending</p>
        <div className="h-36" role="img" aria-label="Bar chart of daily spending over the last 30 days">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} syncId="overview" margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={C.grid} />
              <XAxis dataKey="day" {...axisProps} tickFormatter={dayTick} minTickGap={24} hide />
              <YAxis {...axisProps} width={56} tickFormatter={moneyCompact(currency)} />
              <Tooltip {...tooltipProps} labelFormatter={(l) => formatDate(String(l), { weekday: "short", month: "short", day: "numeric" })} formatter={(v) => [money(currency)(v), "Spent"]} />
              <Bar dataKey="expense" fill={C[1]} radius={[4, 4, 0, 0]} maxBarSize={14} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div>
        <div className="mb-1 flex items-center justify-between gap-2">
          <p className="text-xs font-medium text-muted-foreground">Wellness score (%)</p>
          <Legend items={[{ label: "Habit completion", color: C[2] }, { label: "Mood (×10)", color: C[3] }]} />
        </div>
        <div className="h-36" role="img" aria-label="Line chart of habit completion and mood over the last 30 days">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={wellness} syncId="overview" margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={C.grid} />
              <XAxis dataKey="day" {...axisProps} tickFormatter={dayTick} minTickGap={24} />
              <YAxis {...axisProps} width={56} domain={[0, 100]} ticks={[0, 50, 100]} />
              <Tooltip
                {...tooltipProps}
                cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }}
                labelFormatter={(l) => formatDate(String(l), { weekday: "short", month: "short", day: "numeric" })}
                formatter={(v, name) =>
                  name === "mood" ? [`${formatNumber(Number(v) / 10)} / 10`, "Mood"] : [`${formatNumber(Number(v))}%`, "Habits"]
                }
              />
              <Line type="monotone" dataKey="habits" stroke={C[2]} strokeWidth={2} dot={false} connectNulls activeDot={{ r: 4 }} />
              <Line type="monotone" dataKey="mood" stroke={C[3]} strokeWidth={2} dot={false} connectNulls activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <DataTable
        caption="Daily spending, habit completion and mood"
        columns={["Date", "Spent", "Habits %", "Mood"]}
        rows={data.map((d) => [formatDate(d.day), formatMoney(d.expense, currency), d.habitCompletion, d.mood])}
      />
    </div>
  );
}

/* ---------- Finance: monthly income vs expense ---------- */

export function IncomeExpenseChart({
  data,
  currency,
}: {
  data: { month: string; income: number; expense: number }[];
  currency: string;
}) {
  if (!data.some((d) => d.income || d.expense)) return <ChartEmpty />;
  const label = (m: string) => formatDate(m, { month: "short" });
  return (
    <div>
      <Legend items={[{ label: "Income", color: C[2] }, { label: "Expenses", color: C[1] }]} />
      <div className="mt-3 h-60" role="img" aria-label="Grouped bar chart of monthly income and expenses">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barGap={2} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={C.grid} />
            <XAxis dataKey="month" {...axisProps} tickFormatter={label} />
            <YAxis {...axisProps} width={56} tickFormatter={moneyCompact(currency)} />
            <Tooltip {...tooltipProps} labelFormatter={(l) => formatDate(String(l), { month: "long", year: "numeric" })} formatter={(v, n) => [money(currency)(v), n === "income" ? "Income" : "Expenses"]} />
            <Bar dataKey="income" fill={C[2]} radius={[4, 4, 0, 0]} maxBarSize={28} />
            <Bar dataKey="expense" fill={C[1]} radius={[4, 4, 0, 0]} maxBarSize={28} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable
        caption="Monthly income and expenses"
        columns={["Month", "Income", "Expenses", "Net"]}
        rows={data.map((d) => [label(d.month), formatMoney(d.income, currency), formatMoney(d.expense, currency), formatMoney(d.income - d.expense, currency)])}
      />
    </div>
  );
}

/* ---------- Wellness: weekly workout minutes ---------- */

export function WorkoutWeeklyChart({ data }: { data: { week: string; minutes: number; sessions: number }[] }) {
  if (!data.some((d) => d.minutes)) return <ChartEmpty message="Log a workout to see your weekly trend." />;
  return (
    <div>
      <div className="h-48" role="img" aria-label="Bar chart of workout minutes per week for the last 8 weeks">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
            <CartesianGrid vertical={false} stroke={C.grid} />
            <XAxis dataKey="week" {...axisProps} tickFormatter={dayTick} />
            <YAxis {...axisProps} width={40} />
            <Tooltip {...tooltipProps} labelFormatter={(l) => `Week of ${formatDate(String(l))}`} formatter={(v, _n, item) => [`${v} min · ${(item?.payload as { sessions?: number })?.sessions ?? 0} sessions`, "Workouts"]} />
            <Bar dataKey="minutes" fill={C[2]} radius={[4, 4, 0, 0]} maxBarSize={32} />
          </BarChart>
        </ResponsiveContainer>
      </div>
      <DataTable caption="Workout minutes per week" columns={["Week of", "Minutes", "Sessions"]} rows={data.map((d) => [formatDate(d.week), d.minutes, d.sessions])} />
    </div>
  );
}

/* ---------- Analytics: cumulative cashflow and savings rate (two charts, one axis each) ---------- */

type SeriesPoint = {
  day: string;
  income: number;
  expense: number;
  cumulative: number;
  savingsRate: number | null;
  mood: number | null;
  sleep: number | null;
  habitCompletion: number | null;
};

export function CashflowCharts({ data, currency }: { data: SeriesPoint[]; currency: string }) {
  if (!data.length) return <ChartEmpty />;
  return (
    <div className="flex flex-col gap-4">
      <div>
        <p className="mb-1 text-xs font-medium text-muted-foreground">Cumulative net cashflow</p>
        <div className="h-44" role="img" aria-label="Area chart of cumulative net cashflow">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={data} syncId="analytics" margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="cf" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="var(--chart-1)" stopOpacity={0.25} />
                  <stop offset="100%" stopColor="var(--chart-1)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke={C.grid} />
              <XAxis dataKey="day" {...axisProps} tickFormatter={dayTick} minTickGap={28} hide />
              <YAxis {...axisProps} width={60} tickFormatter={moneyCompact(currency)} />
              <Tooltip {...tooltipProps} cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }} labelFormatter={(l) => formatDate(String(l), { weekday: "short", month: "short", day: "numeric" })} formatter={(v) => [money(currency)(v), "Cumulative net"]} />
              <Area type="monotone" dataKey="cumulative" stroke={C[1]} strokeWidth={2} fill="url(#cf)" activeDot={{ r: 4 }} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
      <div>
        <p className="mb-1 text-xs font-medium text-muted-foreground">Savings rate to date (%)</p>
        <div className="h-36" role="img" aria-label="Line chart of running savings rate">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={data} syncId="analytics" margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <CartesianGrid vertical={false} stroke={C.grid} />
              <XAxis dataKey="day" {...axisProps} tickFormatter={dayTick} minTickGap={28} />
              <YAxis {...axisProps} width={60} tickFormatter={(v) => `${v}%`} />
              <Tooltip {...tooltipProps} cursor={{ stroke: "var(--muted-foreground)", strokeDasharray: "3 3" }} labelFormatter={(l) => formatDate(String(l), { weekday: "short", month: "short", day: "numeric" })} formatter={(v) => [v === null ? "–" : `${formatNumber(Number(v))}%`, "Savings rate"]} />
              <Line type="monotone" dataKey="savingsRate" stroke={C[2]} strokeWidth={2} dot={false} connectNulls activeDot={{ r: 4 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
      <DataTable
        caption="Daily cashflow"
        columns={["Date", "Income", "Expenses", "Cumulative net", "Savings rate"]}
        rows={data.map((d) => [formatDate(d.day), formatMoney(d.income, currency), formatMoney(d.expense, currency), formatMoney(d.cumulative, currency), d.savingsRate === null ? null : `${d.savingsRate}%`])}
      />
    </div>
  );
}

/* ---------- Analytics: expense donut ---------- */

export function ExpenseDonut({ data, currency }: { data: { name: string; color: string; value: number }[]; currency: string }) {
  if (!data.length) return <ChartEmpty message="No expenses in this period." />;
  // Keep at most 6 slices; fold the rest into "Other"
  const top = data.slice(0, 6);
  const rest = data.slice(6).reduce((s, d) => s + d.value, 0);
  const slices = rest > 0 ? [...top, { name: "Other", color: "#94A3B8", value: Math.round(rest * 100) / 100 }] : top;
  const total = slices.reduce((s, d) => s + d.value, 0);
  return (
    <div className="@container">
      <div className="grid items-center gap-5 @md:grid-cols-[160px_minmax(0,1fr)]">
        <div className="relative mx-auto h-40 w-40" role="img" aria-label="Donut chart of expenses by category">
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={slices} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="100%" paddingAngle={1} stroke="var(--card)" strokeWidth={2}>
                {slices.map((s) => (
                  <Cell key={s.name} fill={s.color} />
                ))}
              </Pie>
              <Tooltip {...tooltipProps} formatter={(v, n) => [`${money(currency)(v)} (${formatNumber((Number(v) / total) * 100)}%)`, String(n)]} />
            </PieChart>
          </ResponsiveContainer>
          <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
            <div>
              <p className="text-[11px] text-muted-foreground">Total</p>
              <p className="text-sm font-semibold tabular-nums">{formatMoney(total, currency, true)}</p>
            </div>
          </div>
        </div>
        <ul className="flex flex-col gap-2 text-sm">
          {slices.map((s) => (
            <li key={s.name} className="flex items-center gap-2">
              <span aria-hidden className="size-2.5 shrink-0 rounded-sm" style={{ background: s.color }} />
              <span className="min-w-0 flex-1 truncate">{s.name}</span>
              <span className="w-12 text-right tabular-nums text-muted-foreground">{formatNumber((s.value / total) * 100)}%</span>
              <span className="text-right tabular-nums">{formatMoney(s.value, currency)}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/* ---------- Analytics: habit completion heatmap (calendar grid) ---------- */

export function HabitHeatmap({ data }: { data: { day: string; value: number | null; done: number; total: number }[] }) {
  if (!data.length || data.every((d) => !d.total)) return <ChartEmpty message="Create habits to build your heatmap." />;
  // Pad to start on Monday so columns are weeks
  const first = new Date(`${data[0]!.day}T00:00:00Z`);
  const pad = (first.getUTCDay() + 6) % 7;
  const cells: (typeof data[number] | null)[] = [...Array(pad).fill(null), ...data];
  const level = (v: number | null) => (v === null ? -1 : v === 0 ? 0 : v < 34 ? 1 : v < 67 ? 2 : v < 100 ? 3 : 4);
  const shades = ["var(--muted)", "color-mix(in oklab, var(--chart-2) 30%, var(--muted))", "color-mix(in oklab, var(--chart-2) 55%, var(--muted))", "color-mix(in oklab, var(--chart-2) 80%, var(--muted))", "var(--chart-2)"];
  return (
    <div>
      <div className="overflow-x-auto pb-1">
        <div
          role="grid"
          aria-label="Habit completion per day over the last 13 weeks"
          className="grid w-max grid-flow-col grid-rows-7 gap-1"
        >
          {cells.map((c, i) =>
            c ? (
              <div
                key={c.day}
                role="gridcell"
                tabIndex={0}
                title={`${formatDate(c.day, { weekday: "short", month: "short", day: "numeric" })}: ${c.done}/${c.total} habits`}
                aria-label={`${formatDate(c.day, { weekday: "long", month: "long", day: "numeric" })}: ${c.done} of ${c.total} habits done`}
                className="size-3.5 rounded-[3px] outline-offset-1 focus-visible:outline-2 focus-visible:outline-ring sm:size-4"
                style={{ background: level(c.value) < 0 ? "transparent" : shades[level(c.value)] }}
              />
            ) : (
              <div key={`pad-${i}`} aria-hidden className="size-3.5 sm:size-4" />
            ),
          )}
        </div>
      </div>
      <div className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground" aria-hidden>
        Less
        {shades.map((s, i) => (
          <span key={i} className="size-3 rounded-[3px]" style={{ background: s }} />
        ))}
        More
      </div>
    </div>
  );
}

/* ---------- Analytics: cross-correlation scatter ---------- */

const PAIRS = {
  spendMood: { x: "mood", y: "expense", xLabel: "Mood (1–10)", yLabel: "Spent", title: "Spending vs mood" },
  sleepHabits: { x: "sleep", y: "habitCompletion", xLabel: "Sleep (hours)", yLabel: "Habit completion %", title: "Sleep vs habit completion" },
  sleepMood: { x: "sleep", y: "mood", xLabel: "Sleep (hours)", yLabel: "Mood (1–10)", title: "Sleep vs mood" },
} as const;
type PairKey = keyof typeof PAIRS;

export function CorrelationChart({
  data,
  currency,
  correlations,
}: {
  data: SeriesPoint[];
  currency: string;
  correlations: Record<PairKey, number | null>;
}) {
  const [pair, setPair] = useState<PairKey>("spendMood");
  const p = PAIRS[pair];
  const points = data
    .map((d) => ({ day: d.day, x: d[p.x] as number | null, y: d[p.y] as number | null }))
    .filter((d): d is { day: string; x: number; y: number } => d.x !== null && d.y !== null);
  const r = correlations[pair];
  const fmtY = (v: number) => (p.y === "expense" ? formatMoney(v, currency, true) : formatNumber(v));

  return (
    <div>
      <div role="radiogroup" aria-label="Choose metrics to compare" className="flex flex-wrap gap-2">
        {(Object.keys(PAIRS) as PairKey[]).map((k) => (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={pair === k}
            onClick={() => setPair(k)}
            className="rounded-full border border-border px-3 py-1 text-xs font-medium text-muted-foreground hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring aria-checked:border-primary aria-checked:bg-primary/10 aria-checked:text-primary"
          >
            {PAIRS[k].title}
          </button>
        ))}
      </div>
      <p className="mt-3 text-sm">
        <span className="font-semibold tabular-nums">r = {r === null ? "–" : r.toFixed(2)}</span>
        <span className="text-muted-foreground"> · {points.length} days with data</span>
      </p>
      {points.length < 3 ? (
        <div className="mt-3 h-56"><ChartEmpty message="Log a few check-ins to compare these metrics." /></div>
      ) : (
        <div className="mt-3 h-56" role="img" aria-label={`Scatter plot of ${p.title.toLowerCase()}, correlation ${r ?? "unknown"}`}>
          <ResponsiveContainer width="100%" height="100%">
            <ScatterChart margin={{ top: 8, right: 8, bottom: 16, left: 0 }}>
              <CartesianGrid stroke={C.grid} />
              <XAxis type="number" dataKey="x" name={p.xLabel} {...axisProps} domain={["dataMin", "dataMax"]} label={{ value: p.xLabel, position: "insideBottom", offset: -8, fill: "var(--muted-foreground)", fontSize: 11 }} />
              <YAxis type="number" dataKey="y" name={p.yLabel} {...axisProps} width={56} tickFormatter={fmtY} />
              <ZAxis range={[60, 60]} />
              <Tooltip
                {...tooltipProps}
                cursor={{ strokeDasharray: "3 3" }}
                formatter={(v, n) => [n === p.yLabel ? fmtY(Number(v)) : formatNumber(Number(v)), String(n)]}
              />
              <Scatter data={points} fill={C[1]} fillOpacity={0.75} stroke="var(--card)" strokeWidth={1.5} />
            </ScatterChart>
          </ResponsiveContainer>
        </div>
      )}
      <DataTable caption={p.title} columns={["Date", p.xLabel, p.yLabel]} rows={points.map((d) => [formatDate(d.day), d.x, fmtY(d.y)])} />
    </div>
  );
}
