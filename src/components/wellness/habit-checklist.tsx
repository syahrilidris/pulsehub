"use client";

import { useOptimistic, useTransition } from "react";
import { Archive, Check, Flame, ListChecks } from "lucide-react";
import { toast } from "sonner";
import { archiveHabit, setHabitDone } from "@/actions/wellness";
import { EmptyState } from "@/components/empty-state";
import { cn } from "@/lib/utils";

export type HabitItem = {
  id: string;
  name: string;
  color: string;
  doneToday: boolean;
  currentStreak: number;
  longestStreak: number;
  last7: number;
  target_per_week: number;
};

export function HabitChecklist({ habits, compact = false }: { habits: HabitItem[]; compact?: boolean }) {
  const [, startTransition] = useTransition();
  const [items, apply] = useOptimistic(habits, (state, u: { id: string; done: boolean }) =>
    state.map((h) => {
      if (h.id !== u.id) return h;
      // Optimistic streak: +1 when completing today, -1 when undoing
      const streak = u.done ? h.currentStreak + 1 : Math.max(0, h.currentStreak - 1);
      return { ...h, doneToday: u.done, currentStreak: h.doneToday === u.done ? h.currentStreak : streak, last7: h.last7 + (h.doneToday === u.done ? 0 : u.done ? 1 : -1) };
    }),
  );

  if (habits.length === 0) {
    return <EmptyState icon={ListChecks} title="No habits yet" description="Add a habit to start building streaks." />;
  }

  const toggle = (h: HabitItem) =>
    startTransition(async () => {
      const done = !h.doneToday;
      apply({ id: h.id, done });
      const res = await setHabitDone({ habitId: h.id, done });
      if (!res.ok) toast.error(res.error);
    });

  const doneCount = items.filter((h) => h.doneToday).length;

  return (
    <div className="flex flex-col gap-3">
      <p className="text-xs text-muted-foreground" aria-live="polite">
        {doneCount} of {items.length} done today
      </p>
      <ul className="flex flex-col gap-2">
        {items.map((h) => (
          <li key={h.id} className="group flex items-center gap-2">
            <button
              type="button"
              role="checkbox"
              aria-checked={h.doneToday}
              onClick={() => toggle(h)}
              className={cn(
                "flex min-w-0 flex-1 items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-left transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                h.doneToday && "bg-muted/60",
              )}
            >
              <span
                className={cn("grid size-5 shrink-0 place-items-center rounded-md border-2 transition-colors")}
                style={{ borderColor: h.color, background: h.doneToday ? h.color : "transparent" }}
              >
                {h.doneToday && <Check className="size-3.5 text-white" strokeWidth={3} aria-hidden />}
              </span>
              <span className={cn("min-w-0 flex-1 truncate text-sm", h.doneToday && "text-muted-foreground line-through")}>{h.name}</span>
              <span className="inline-flex items-center gap-1 text-xs tabular-nums text-muted-foreground" title="Current streak">
                <Flame className={cn("size-3.5", h.currentStreak > 0 && "text-warning")} aria-hidden />
                <span className="sr-only">Current streak</span>
                {h.currentStreak}d
              </span>
              {!compact && (
                <span className="hidden text-xs tabular-nums text-muted-foreground sm:inline" title="Last 7 days vs weekly target">
                  {h.last7}/{h.target_per_week} wk
                </span>
              )}
            </button>
            {!compact && (
              <button
                type="button"
                aria-label={`Archive ${h.name}`}
                onClick={() =>
                  startTransition(async () => {
                    const res = await archiveHabit(h.id);
                    if (res.ok) toast.success(res.message);
                    else toast.error(res.error);
                  })
                }
                className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              >
                <Archive className="size-4" aria-hidden />
              </button>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
