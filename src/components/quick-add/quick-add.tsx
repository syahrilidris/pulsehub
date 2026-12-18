"use client";

import { useOptimistic, useState, useTransition } from "react";
import { Check, Dumbbell, ListChecks, Plus, Receipt } from "lucide-react";
import { toast } from "sonner";
import { setHabitDone } from "@/actions/wellness";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { TransactionForm, type TxFormData } from "@/components/forms/transaction-form";
import { WorkoutForm } from "@/components/forms/workout-form";
import { cn } from "@/lib/utils";

type Data = TxFormData & { habits: { id: string; name: string; doneToday: boolean }[] };

export function QuickAdd({ data }: { data: Data }) {
  const [open, setOpen] = useState(false);
  const [tab, setTab] = useState("transaction");
  const close = () => setOpen(false);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button aria-label="Quick add">
          <Plus aria-hidden /> <span className="hidden sm:inline">Quick add</span>
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Quick add</DialogTitle>
          <DialogDescription>Log a transaction, tick off a habit or record a workout.</DialogDescription>
        </DialogHeader>
        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="w-full">
            <TabsTrigger value="transaction"><Receipt aria-hidden /> Transaction</TabsTrigger>
            <TabsTrigger value="habit"><ListChecks aria-hidden /> Habit</TabsTrigger>
            <TabsTrigger value="workout"><Dumbbell aria-hidden /> Workout</TabsTrigger>
          </TabsList>
          <TabsContent value="transaction">
            <TransactionForm data={data} onDone={close} />
          </TabsContent>
          <TabsContent value="habit">
            <HabitQuickList habits={data.habits} />
          </TabsContent>
          <TabsContent value="workout">
            <WorkoutForm today={data.today} onDone={close} />
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}

function HabitQuickList({ habits }: { habits: Data["habits"] }) {
  const [, startTransition] = useTransition();
  const [optimistic, setOptimistic] = useOptimistic(
    habits,
    (state, update: { id: string; done: boolean }) =>
      state.map((h) => (h.id === update.id ? { ...h, doneToday: update.done } : h)),
  );

  if (habits.length === 0) {
    return <p className="text-sm text-muted-foreground">No habits yet. Create one on the Wellness page.</p>;
  }

  return (
    <ul className="flex flex-col gap-2">
      {optimistic.map((h) => (
        <li key={h.id}>
          <button
            type="button"
            role="checkbox"
            aria-checked={h.doneToday}
            onClick={() =>
              startTransition(async () => {
                const done = !h.doneToday;
                setOptimistic({ id: h.id, done });
                const res = await setHabitDone({ habitId: h.id, done });
                if (!res.ok) toast.error(res.error);
                else toast.success(done ? `${h.name} done` : `${h.name} unmarked`);
              })
            }
            className={cn(
              "flex w-full items-center gap-3 rounded-lg border border-border px-3 py-2.5 text-left text-sm transition-colors hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              h.doneToday && "border-success/40 bg-success/10",
            )}
          >
            <span
              className={cn(
                "grid size-5 place-items-center rounded-md border",
                h.doneToday ? "border-success bg-success text-background" : "border-border",
              )}
            >
              {h.doneToday && <Check className="size-3.5" aria-hidden />}
            </span>
            <span className="flex-1">{h.name}</span>
            <span className="text-xs text-muted-foreground">{h.doneToday ? "Done today" : "Not yet"}</span>
          </button>
        </li>
      ))}
    </ul>
  );
}
