"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { trackEvent } from "@/lib/events";
import { dbError, formObject, hexColor, invalid, isoDate } from "./helpers";
import type { ActionResult } from "./types";

function refresh() {
  revalidatePath("/", "layout");
}

const habitSchema = z.object({
  name: z.string().min(1, "Enter a habit name").max(60),
  targetPerWeek: z.coerce.number().int().min(1).max(7).default(7),
  color: hexColor.default("#22C55E"),
});

export async function createHabit(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = habitSchema.safeParse(formObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("habits").insert({
    user_id: userId,
    name: parsed.data.name,
    target_per_week: parsed.data.targetPerWeek,
    color: parsed.data.color,
  });
  if (error) return dbError("Could not create the habit.");
  await trackEvent(supabase, userId, "wellness", "habit_created");
  refresh();
  return { ok: true, message: "Habit added" };
}

const setHabitSchema = z.object({ habitId: z.uuid(), done: z.boolean(), date: isoDate.optional() });

/** Idempotent: sets the habit's state for the day rather than flipping it. */
export async function setHabitDone(input: { habitId: string; done: boolean; date?: string }): Promise<ActionResult> {
  const parsed = setHabitSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.rpc("set_habit_log", {
    p_habit_id: parsed.data.habitId,
    p_done: parsed.data.done,
    ...(parsed.data.date ? { p_date: parsed.data.date } : {}),
  });
  if (error) return dbError("Could not update the habit.");
  await trackEvent(supabase, userId, "wellness", parsed.data.done ? "habit_completed" : "habit_uncompleted");
  refresh();
  return { ok: true };
}


export async function archiveHabit(id: string): Promise<ActionResult> {
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return dbError("Unknown habit");
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("habits").update({ archived: true }).eq("id", parsed.data).eq("user_id", userId);
  if (error) return dbError("Could not archive the habit.");
  refresh();
  return { ok: true, message: "Habit archived" };
}

const checkinSchema = z.object({
  checkinDate: isoDate,
  mood: z.coerce.number().int().min(1).max(10),
  energy: z.coerce.number().int().min(1).max(10),
  sleepHours: z.coerce.number().min(0).max(24).transform((n) => Math.round(n * 10) / 10),
  waterMl: z.coerce.number().int().min(0).max(10000),
  note: z.string().max(1000).default(""),
});

export async function saveCheckin(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = checkinSchema.safeParse(formObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const c = parsed.data;
  const { error } = await supabase.from("wellness_checkins").upsert(
    {
      user_id: userId,
      checkin_date: c.checkinDate,
      mood: c.mood,
      energy: c.energy,
      sleep_hours: c.sleepHours,
      water_ml: c.waterMl,
      note: c.note,
    },
    { onConflict: "user_id,checkin_date" },
  );
  if (error) return dbError("Could not save your check-in.");
  await trackEvent(supabase, userId, "wellness", "checkin_saved", { mood: c.mood, sleep: c.sleepHours });
  refresh();
  return { ok: true, message: "Check-in saved" };
}

const workoutSchema = z.object({
  performedOn: isoDate,
  activity: z.string().min(1, "Enter an activity").max(40),
  durationMin: z.coerce.number({ error: "Enter minutes" }).int().min(1, "At least 1 minute").max(600),
  calories: z.coerce.number().int().min(0).max(10000).optional(),
  intensity: z.enum(["low", "moderate", "high"]).default("moderate"),
  notes: z.string().max(280).default(""),
});

export async function createWorkout(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = workoutSchema.safeParse(formObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const w = parsed.data;
  const { error } = await supabase.from("workouts").insert({
    user_id: userId,
    performed_on: w.performedOn,
    activity: w.activity,
    duration_min: w.durationMin,
    calories: w.calories ?? null,
    intensity: w.intensity,
    notes: w.notes,
  });
  if (error) return dbError("Could not log the workout.");
  await trackEvent(supabase, userId, "wellness", "workout_logged", { minutes: w.durationMin, activity: w.activity });
  refresh();
  return { ok: true, message: "Workout logged" };
}

export async function deleteWorkout(id: string): Promise<ActionResult> {
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return dbError("Unknown workout");
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("workouts").delete().eq("id", parsed.data).eq("user_id", userId);
  if (error) return dbError("Could not delete the workout.");
  refresh();
  return { ok: true, message: "Workout deleted" };
}
