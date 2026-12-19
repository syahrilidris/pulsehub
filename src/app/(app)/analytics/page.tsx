import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { Activity, Brain, Download, Dumbbell, PiggyBank } from "lucide-react";
import { getAnalytics } from "@/lib/data";
import { cn, describeCorrelation, formatMoney, formatNumber, parseRange, RANGES, type RangeKey } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { PageSkeleton } from "@/components/ui/skeleton";
import { CashflowCharts, CorrelationChart, ExpenseDonut, HabitHeatmap } from "@/components/charts/charts";

export const metadata: Metadata = { title: "Analytics" };

type SP = Record<string, string | string[] | undefined>;

export default function AnalyticsPage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Analytics" description="How your money, habits and wellbeing move together." />
          <PageSkeleton />
        </>
      }
    >
      <Analytics searchParams={searchParams} />
    </Suspense>
  );
}

function RangeSelector({ range }: { range: RangeKey }) {
  return (
    <nav aria-label="Time range" className="inline-flex h-10 items-center gap-1 rounded-lg border border-border bg-card p-1">
      {(Object.keys(RANGES) as RangeKey[]).map((r) => (
        <Link
          key={r}
          href={`/analytics?range=${r}`}
          scroll={false}
          aria-current={r === range ? "page" : undefined}
          className={cn(
            "rounded-md px-3 py-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
            r === range && "bg-primary text-primary-foreground hover:text-primary-foreground",
          )}
        >
          {r}
        </Link>
      ))}
    </nav>
  );
}

async function Analytics({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const range = parseRange(sp.range);
  const a = await getAnalytics(range);
  const s = a.summary;
  const cur = a.currency;

  return (
    <>
      <PageHeader
        title="Analytics"
        description="How your money, habits and wellbeing move together."
        actions={
          <>
            <RangeSelector range={range} />
            <Button asChild variant="outline">
              <a href={`/api/analytics/export?module=finance&range=${range}`} download>
                <Download aria-hidden /> Finance CSV
              </a>
            </Button>
            <Button asChild variant="outline">
              <a href={`/api/analytics/export?module=wellness&range=${range}`} download>
                <Download aria-hidden /> Wellness CSV
              </a>
            </Button>
          </>
        }
      />
      <div className="flex flex-col gap-6">
        <section aria-label="Summary" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard label={`Savings rate · ${range}`} value={`${formatNumber(s.savingsRate)}%`} icon={PiggyBank}
            sub={`${formatMoney(s.totalIncome, cur, true)} in · ${formatMoney(s.totalExpense, cur, true)} out`} />
          <StatCard label="Avg habit completion" value={s.avgHabitCompletion === null ? "–" : `${formatNumber(s.avgHabitCompletion)}%`} icon={Activity} sub="of active habits per day" />
          <StatCard label="Avg mood" value={s.avgMood === null ? "–" : `${formatNumber(s.avgMood)}/10`} icon={Brain}
            sub={s.avgSleep === null ? undefined : `${formatNumber(s.avgSleep)} h avg sleep`} />
          <StatCard label="Workout time" value={`${formatNumber(s.totalWorkoutMin / 60)} h`} icon={Dumbbell} sub={`${s.totalWorkoutMin} minutes`} />
        </section>

        <div className="grid gap-6 xl:grid-cols-5">
          <Card className="xl:col-span-3">
            <CardHeader>
              <CardTitle>Cashflow &amp; savings rate</CardTitle>
              <CardDescription>Running totals over the last {a.days} days</CardDescription>
            </CardHeader>
            <CardContent>
              <CashflowCharts data={a.series} currency={cur} />
            </CardContent>
          </Card>
          <Card className="xl:col-span-2">
            <CardHeader>
              <CardTitle>Where the money went</CardTitle>
              <CardDescription>Expenses by category · {range}</CardDescription>
            </CardHeader>
            <CardContent>
              <ExpenseDonut data={a.donut} currency={cur} />
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 xl:grid-cols-5">
          <Card className="xl:col-span-3">
            <CardHeader>
              <CardTitle>Cross-domain correlation</CardTitle>
              <CardDescription>Each dot is one day with a check-in · Pearson r</CardDescription>
            </CardHeader>
            <CardContent>
              <CorrelationChart
                data={a.series}
                currency={cur}
                correlations={{ spendMood: s.corrSpendingMood, sleepHabits: s.corrSleepHabits, sleepMood: s.corrSleepMood }}
              />
            </CardContent>
          </Card>
          <div className="flex flex-col gap-6 xl:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Habit heatmap</CardTitle>
                <CardDescription>Daily completion, last 13 weeks</CardDescription>
              </CardHeader>
              <CardContent>
                <HabitHeatmap data={a.heatmap} />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle>Insights</CardTitle>
                <CardDescription>Patterns in the last {a.days} days</CardDescription>
              </CardHeader>
              <CardContent>
                <ul className="flex flex-col gap-3 text-sm">
                  <li>
                    <p className="font-medium">Sleep → habits</p>
                    <p className="text-muted-foreground">{describeCorrelation(s.corrSleepHabits)} (r = {s.corrSleepHabits ?? "–"}).</p>
                  </li>
                  <li>
                    <p className="font-medium">Sleep → mood</p>
                    <p className="text-muted-foreground">{describeCorrelation(s.corrSleepMood)} (r = {s.corrSleepMood ?? "–"}).</p>
                  </li>
                  <li>
                    <p className="font-medium">Mood → spending</p>
                    <p className="text-muted-foreground">
                      {s.spendLowMood !== null && s.spendHighMood !== null
                        ? `On low-mood days (5 or below) you spent ${formatMoney(s.spendLowMood, cur)} a day on average, versus ${formatMoney(s.spendHighMood, cur)} on good days (7+).`
                        : "Log more check-ins to compare spending on low and high mood days."}
                    </p>
                  </li>
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </>
  );
}
