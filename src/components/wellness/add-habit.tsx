"use client";

import { useId, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { createHabit } from "@/actions/wellness";
import { useActionToast } from "@/hooks/use-action-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input, NativeSelect } from "@/components/ui/input";
import { Field, errProps } from "@/components/forms/field";
import { ColorPicker } from "@/components/forms/color-picker";

export function AddHabitDialog() {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const { formAction, pending, fieldError } = useActionToast(createHabit, () => setOpen(false));
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary"><Plus aria-hidden /> Add habit</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New habit</DialogTitle>
          <DialogDescription>Small, specific habits are easier to keep.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4" noValidate>
          <Field id={`${uid}-name`} label="Habit" error={fieldError("name")}>
            <Input id={`${uid}-name`} name="name" maxLength={60} required placeholder="e.g. Stretch for 5 minutes" {...errProps(`${uid}-name`, fieldError("name"))} />
          </Field>
          <Field id={`${uid}-target`} label="Target days per week">
            <NativeSelect id={`${uid}-target`} name="targetPerWeek" defaultValue="7">
              {[7, 6, 5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n}</option>)}
            </NativeSelect>
          </Field>
          <ColorPicker name="color" defaultValue="#22C55E" />
          <Button type="submit" disabled={pending}>
            {pending && <Loader2 className="animate-spin" aria-hidden />} Add habit
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
