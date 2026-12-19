"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { trackEvent } from "@/lib/events";
import { CURRENCIES } from "@/lib/utils";
import { dbError, formObject, invalid } from "./helpers";
import type { ActionResult } from "./types";

function isTimezone(tz: string) {
  try {
    new Intl.DateTimeFormat("en-US", { timeZone: tz });
    return true;
  } catch {
    return false;
  }
}

const profileSchema = z.object({
  fullName: z.string().max(120).default(""),
  currency: z.enum(CURRENCIES),
  timezone: z.string().max(64).refine(isTimezone, "Choose a valid timezone"),
});

export async function updateProfile(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = profileSchema.safeParse(formObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("profiles")
    .update({
      full_name: parsed.data.fullName || null,
      currency: parsed.data.currency,
      timezone: parsed.data.timezone,
    })
    .eq("id", userId);
  if (error) return dbError("Could not save your profile.");
  await trackEvent(supabase, userId, "system", "profile_updated", { currency: parsed.data.currency });
  revalidatePath("/", "layout");
  return { ok: true, message: "Profile saved" };
}

const themeSchema = z.enum(["dark", "light", "system"]);

export async function updateTheme(theme: string): Promise<ActionResult> {
  const parsed = themeSchema.safeParse(theme);
  if (!parsed.success) return dbError("Unknown theme");
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("profiles").update({ theme: parsed.data }).eq("id", userId);
  if (error) return dbError("Could not save the theme.");
  return { ok: true };
}

/** Guarded on the database side: seeds only once, and only into an empty account. */
export async function loadSampleData(): Promise<ActionResult> {
  const { supabase } = await requireUser();
  const { data, error } = await supabase.rpc("seed_demo_data");
  if (error) return dbError("Could not load sample data.");
  const result = (data ?? {}) as { seeded?: boolean; reason?: string };
  if (!result.seeded) {
    return {
      ok: false,
      error:
        result.reason === "already_seeded"
          ? "Sample data was already loaded for this account."
          : "Sample data can only be loaded into an empty account.",
    };
  }
  revalidatePath("/", "layout");
  return { ok: true, message: "Loaded 90 days of sample data" };
}
