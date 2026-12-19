"use client";

import { useId, useState } from "react";
import { Loader2 } from "lucide-react";
import { saveCheckin } from "@/actions/wellness";
import { useActionToast } from "@/hooks/use-action-toast";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type Checkin = { mood: number; energy: number; sleep_hours: number; water_ml: number; note: string } | null;

function SliderField({
  id,
  label,
  value,
  onChange,
  min,
  max,
  step,
  format,
}: {
  id: string;
  label: string;
  value: number;
  onChange: (v: number) => void;
  min: number;
  max: number;
  step: number;
  format: (v: number) => string;
}) {
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-center justify-between">
        <Label id={id}>{label}</Label>
        <span className="text-sm font-semibold tabular-nums" aria-hidden>{format(value)}</span>
      </div>
      <Slider
        aria-labelledby={id}
        aria-label={label}
        aria-valuetext={format(value)}
        value={[value]}
        min={min}
        max={max}
        step={step}
        onValueChange={([v]) => onChange(v ?? value)}
      />
    </div>
  );
}

export function CheckinForm({ today, checkin }: { today: string; checkin: Checkin }) {
  const uid = useId();
  const [mood, setMood] = useState(checkin?.mood ?? 7);
  const [energy, setEnergy] = useState(checkin?.energy ?? 6);
  const [sleep, setSleep] = useState(Number(checkin?.sleep_hours ?? 7));
  const [water, setWater] = useState(checkin?.water_ml ?? 1500);
  const { formAction, pending } = useActionToast(saveCheckin);

  return (
    <form action={formAction} className="flex flex-col gap-5">
      <input type="hidden" name="checkinDate" value={today} />
      <input type="hidden" name="mood" value={mood} />
      <input type="hidden" name="energy" value={energy} />
      <input type="hidden" name="sleepHours" value={sleep} />
      <input type="hidden" name="waterMl" value={water} />
      <div className="grid gap-5 sm:grid-cols-2">
        <SliderField id={`${uid}-mood`} label="Mood" value={mood} onChange={setMood} min={1} max={10} step={1} format={(v) => `${v}/10`} />
        <SliderField id={`${uid}-energy`} label="Energy" value={energy} onChange={setEnergy} min={1} max={10} step={1} format={(v) => `${v}/10`} />
        <SliderField id={`${uid}-sleep`} label="Sleep" value={sleep} onChange={setSleep} min={0} max={12} step={0.5} format={(v) => `${v} h`} />
        <SliderField id={`${uid}-water`} label="Water" value={water} onChange={setWater} min={0} max={4000} step={250} format={(v) => `${(v / 1000).toFixed(2)} L`} />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor={`${uid}-note`}>Journal note</Label>
        <Textarea id={`${uid}-note`} name="note" maxLength={1000} defaultValue={checkin?.note ?? ""} placeholder="How did today feel?" />
      </div>
      <Button type="submit" disabled={pending} className="self-start">
        {pending && <Loader2 className="animate-spin" aria-hidden />}
        {checkin ? "Update check-in" : "Save check-in"}
      </Button>
    </form>
  );
}
