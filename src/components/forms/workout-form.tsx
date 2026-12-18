"use client";

import { useId, useRef } from "react";
import { Loader2 } from "lucide-react";
import { createWorkout } from "@/actions/wellness";
import { useActionToast } from "@/hooks/use-action-toast";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Field, errProps } from "./field";

const ACTIVITIES = ["Running", "Strength", "Cycling", "Yoga", "HIIT", "Swimming", "Walking", "Sports"];

export function WorkoutForm({ today, onDone }: { today: string; onDone?: () => void }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const { formAction, pending, fieldError } = useActionToast(createWorkout, () => {
    formRef.current?.reset();
    onDone?.();
  });

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 sm:grid-cols-2" noValidate>
      <Field id={`${uid}-activity`} label="Activity" error={fieldError("activity")}>
        <Input id={`${uid}-activity`} name="activity" list={`${uid}-activities`} required maxLength={40}
          placeholder="Running" {...errProps(`${uid}-activity`, fieldError("activity"))} />
        <datalist id={`${uid}-activities`}>
          {ACTIVITIES.map((a) => <option key={a} value={a} />)}
        </datalist>
      </Field>
      <Field id={`${uid}-date`} label="Date" error={fieldError("performedOn")}>
        <Input id={`${uid}-date`} name="performedOn" type="date" defaultValue={today} max={today} required />
      </Field>
      <Field id={`${uid}-min`} label="Duration (minutes)" error={fieldError("durationMin")}>
        <Input id={`${uid}-min`} name="durationMin" type="number" min={1} max={600} required inputMode="numeric"
          placeholder="30" {...errProps(`${uid}-min`, fieldError("durationMin"))} />
      </Field>
      <Field id={`${uid}-cal`} label="Calories (optional)" error={fieldError("calories")}>
        <Input id={`${uid}-cal`} name="calories" type="number" min={0} max={10000} inputMode="numeric" placeholder="250" />
      </Field>
      <Field id={`${uid}-int`} label="Intensity" className="sm:col-span-2">
        <NativeSelect id={`${uid}-int`} name="intensity" defaultValue="moderate">
          <option value="low">Low</option>
          <option value="moderate">Moderate</option>
          <option value="high">High</option>
        </NativeSelect>
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending} className="w-full">
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Log workout
        </Button>
      </div>
    </form>
  );
}
