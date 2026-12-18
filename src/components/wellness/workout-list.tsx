"use client";

import { useTransition } from "react";
import { Dumbbell, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteWorkout } from "@/actions/wellness";
import { EmptyState } from "@/components/empty-state";
import { Badge } from "@/components/ui/badge";
import { formatDate } from "@/lib/utils";

type Workout = { id: string; performed_on: string; activity: string; duration_min: number; calories: number | null; intensity: string };

export function WorkoutList({ workouts }: { workouts: Workout[] }) {
  const [pending, start] = useTransition();
  if (!workouts.length) {
    return <EmptyState icon={Dumbbell} title="No workouts yet" description="Log your first session above or with Quick add." />;
  }
  return (
    <ul className="divide-y divide-border">
      {workouts.map((w) => (
        <li key={w.id} className="flex items-center gap-3 py-2.5">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-muted text-muted-foreground">
            <Dumbbell className="size-4" aria-hidden />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{w.activity}</p>
            <p className="text-xs text-muted-foreground">
              {formatDate(w.performed_on, { weekday: "short", month: "short", day: "numeric" })} · {w.duration_min} min
              {w.calories ? ` · ${w.calories} kcal` : ""}
            </p>
          </div>
          <Badge tone={w.intensity === "high" ? "danger" : w.intensity === "low" ? "default" : "warning"} className="capitalize">
            {w.intensity}
          </Badge>
          <button
            type="button"
            disabled={pending}
            aria-label={`Delete ${w.activity} on ${formatDate(w.performed_on)}`}
            onClick={() =>
              start(async () => {
                const res = await deleteWorkout(w.id);
                if (res.ok) toast.success(res.message);
                else toast.error(res.error);
              })
            }
            className="rounded-md p-2 text-muted-foreground hover:bg-muted hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Trash2 className="size-4" aria-hidden />
          </button>
        </li>
      ))}
    </ul>
  );
}
