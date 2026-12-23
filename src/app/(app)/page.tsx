import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ArrowRight, Flame, Moon, Sparkles, TrendingUp, Wallet } from "lucide-react";
import { getOverview } from "@/lib/data";
import { formatDate, formatMoney, formatNumber } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { StatCard } from "@/components/stat-card";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageSkeleton } from "@/components/ui/skeleton";
import { CrossModuleTrend } from "@/components/charts/charts";
import { HabitChecklist } from "@/components/wellness/habit-checklist";
import { SampleDataButton } from "@/components/sample-data-button";
import { EmptyState } from "@/components/empty-state";
import { Receipt } from "lucide-react";

export const metadata: Metadata = { title: "Overview" };

export default function OverviewPage() {
  return (
    <>
      <PageHeader title="Overview" description="Your money, habits and wellbeing at a glance." />
      <Suspense fallback={<PageSkeleton />}>
        <Overview />
      </Suspense>
    </>
  );
}

async function Overview() {
  const o = await getOverview();
  const cur = o.profile.currency;
  const k = o.kpis;
  const sleepDelta = k.avgSleep7 !== null && k.avgSleepPrev7 !== null ? k.avgSleep7 - k.avgSleepPrev7 : null;
  const firstName = o.profile.full_name?.split(" ")[0];

  return (
    <div className="flex flex-col gap-6">
      {o.canSeed && (
        <Card className="border-primary/30 bg-primary/5">
          <CardContent className="flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <Sparkles className="mt-0.5 size-5 text-primary" aria-hidden />
              <div>
                <p className="font-medium">Welcome{firstName ? `, ${firstName}` : ""}!</p>
                <p className="text-sm text-muted-foreground">
                  Start by adding a transaction or a habit, or explore Bintang Finance with realistic sample data. Sample data can
                  only be loaded once, into an empty account.
                </p>
              </div>
            </div>
            <SampleDataButton />
          </CardContent>
        </Card>
      )}

      <section aria-label="Key metrics" className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Net worth" value={formatMoney(k.netWorth, cur)} icon={Wallet} sub="across all accounts" />
        <StatCard
          label="Cashflow this month"
          value={formatMoney(k.cashflow, cur)}
          icon={TrendingUp}
          sub={`${formatMoney(k.income, cur, true)} in · ${formatMoney(k.expense, cur, true)} out`}
        />
        <StatCard
          label="Active habit streak"
          value={`${k.bestStreak} ${k.bestStreak === 1 ? "day" : "days"}`}
          icon={Flame}
          sub={k.bestHabit ?? "Complete a habit to start a streak"}
        />
        <StatCard
          label="7-day avg sleep"
          value={k.avgSleep7 === null ? "–" : `${formatNumber(k.avgSleep7)} h`}
          icon={Moon}
          delta={sleepDelta === null ? null : `${sleepDelta >= 0 ? "+" : ""}${formatNumber(sleepDelta)} h`}
          deltaGood={(sleepDelta ?? 0) >= 0}
          sub={sleepDelta === null ? "Add a check-in to track sleep" : "vs previous 7 days"}
        />
      </section>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader>
            <CardTitle>Cross-module trend</CardTitle>
            <CardDescription>Last 30 days of spending next to habit completion and mood</CardDescription>
          </CardHeader>
          <CardContent>
            <CrossModuleTrend data={o.trend} currency={cur} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <div>
              <CardTitle>Today&apos;s habits</CardTitle>
              <CardDescription>{formatDate(o.today, { weekday: "long", month: "long", day: "numeric" })}</CardDescription>
            </div>
            <Link href="/wellness" className="rounded text-xs font-medium text-primary hover:underline">
              Manage
            </Link>
          </CardHeader>
          <CardContent>
            <HabitChecklist habits={o.habits.map((h) => ({ ...h, longestStreak: 0, last7: 0, target_per_week: 7 }))} compact />
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <div>
            <CardTitle>Recent transactions</CardTitle>
            <CardDescription>Latest activity across your accounts</CardDescription>
          </div>
          <Link href="/finance" className="inline-flex items-center gap-1 rounded text-xs font-medium text-primary hover:underline">
            View all <ArrowRight className="size-3.5" aria-hidden />
          </Link>
        </CardHeader>
        <CardContent>
          {o.recent.length === 0 ? (
            <EmptyState icon={Receipt} title="No transactions yet" description="Use Quick add to record your first income or expense." />
          ) : (
            <ul className="divide-y divide-border">
              {o.recent.map((t) => (
                <li key={t.id} className="flex items-center gap-3 py-3">
                  <span aria-hidden className="size-2.5 shrink-0 rounded-full" style={{ background: t.category?.color ?? "#94A3B8" }} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{t.description || t.category?.name || "Transaction"}</p>
                    <p className="text-xs text-muted-foreground">
                      {t.is_transfer ? "Transfer" : (t.category?.name ?? "Uncategorised")} · {formatDate(t.occurred_on)}
                    </p>
                  </div>
                  <span className={t.kind === "income" && !t.is_transfer ? "text-sm font-medium tabular-nums text-success" : "text-sm font-medium tabular-nums"}>
                    {t.kind === "income" ? "+" : "−"}
                    {formatMoney(t.amount, cur)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
