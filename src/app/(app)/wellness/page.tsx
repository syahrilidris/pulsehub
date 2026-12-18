import { Suspense } from "react";
import type { Metadata } from "next";
import { Droplets, Moon, Smile, Zap } from "lucide-react";
import { getWellness } from "@/lib/data";
import { formatDate, formatNumber } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageSkeleton } from "@/components/ui/skeleton";
import { HabitChecklist } from "@/components/wellness/habit-checklist";
import { AddHabitDialog } from "@/components/wellness/add-habit";
import { CheckinForm } from "@/components/wellness/checkin-form";
import { WorkoutList } from "@/components/wellness/workout-list";
import { WorkoutForm } from "@/components/forms/workout-form";
import { WorkoutWeeklyChart } from "@/components/charts/charts";

export const metadata: Metadata = { title: "Wellness" };

export default function WellnessPage() {
  return (
    <>
      <PageHeader title="Wellness & habits" description="Daily habits, check-ins and workouts." />
      <Suspense fallback={<PageSkeleton cards={0} panels={4} />}>
        <Wellness />
      </Suspense>
    </>
  );
}

async function Wellness() {
  const w = await getWellness();
  const recent = w.recentCheckins;
  const avg = (k: "mood" | "energy" | "sleep_hours" | "water_ml") =>
    recent.length ? recent.reduce((s, c) => s + Number(c[k]), 0) / recent.length : null;

  return (
    <div className="grid gap-6 xl:grid-cols-5">
      <div className="flex flex-col gap-6 xl:col-span-3">
        <Card>
          <CardHeader className="flex-row items-start justify-between">
            <div>
              <CardTitle>Daily habits</CardTitle>
              <CardDescription>{formatDate(w.today, { weekday: "long", month: "long", day: "numeric" })}</CardDescription>
            </div>
            <AddHabitDialog />
          </CardHeader>
          <CardContent>
            <HabitChecklist habits={w.habits} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Workouts</CardTitle>
            <CardDescription>Minutes per week, last 8 weeks</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-6">
            <WorkoutWeeklyChart data={w.weekly} />
            <div>
              <h3 className="mb-3 text-sm font-semibold">Log a workout</h3>
              <WorkoutForm today={w.today} />
            </div>
            <div>
              <h3 className="mb-1 text-sm font-semibold">Recent sessions</h3>
              <WorkoutList workouts={w.workouts} />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex flex-col gap-6 xl:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle>Today&apos;s check-in</CardTitle>
            <CardDescription>{w.checkin ? "You checked in today. Adjust anything that changed." : "How are you doing today?"}</CardDescription>
          </CardHeader>
          <CardContent>
            <CheckinForm today={w.today} checkin={w.checkin ? { ...w.checkin, sleep_hours: Number(w.checkin.sleep_hours) } : null} />
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Last 14 days</CardTitle>
            <CardDescription>{recent.length} check-ins</CardDescription>
          </CardHeader>
          <CardContent>
            <dl className="grid grid-cols-2 gap-3">
              {[
                { label: "Avg mood", icon: Smile, value: avg("mood"), fmt: (v: number) => `${formatNumber(v)}/10` },
                { label: "Avg energy", icon: Zap, value: avg("energy"), fmt: (v: number) => `${formatNumber(v)}/10` },
                { label: "Avg sleep", icon: Moon, value: avg("sleep_hours"), fmt: (v: number) => `${formatNumber(v)} h` },
                { label: "Avg water", icon: Droplets, value: avg("water_ml"), fmt: (v: number) => `${formatNumber(v / 1000, 2)} L` },
              ].map((s) => (
                <div key={s.label} className="rounded-lg border border-border p-3">
                  <dt className="flex items-center gap-1.5 text-xs text-muted-foreground">
                    <s.icon className="size-3.5" aria-hidden /> {s.label}
                  </dt>
                  <dd className="mt-1 text-lg font-semibold tabular-nums">{s.value === null ? "–" : s.fmt(s.value)}</dd>
                </div>
              ))}
            </dl>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
