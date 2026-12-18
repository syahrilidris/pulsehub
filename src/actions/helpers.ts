import "server-only";
import { z } from "zod";
import type { ActionResult } from "./types";

export function invalid(error: z.ZodError): ActionResult<never> {
  const fieldErrors = z.flattenError(error).fieldErrors as Record<string, string[] | undefined>;
  const first = Object.values(fieldErrors).find((v) => v && v.length)?.[0];
  return { ok: false, error: first ?? "Check the form and try again", fieldErrors };
}

export function dbError(message = "Something went wrong. Please try again."): ActionResult<never> {
  return { ok: false, error: message };
}

/** Turns FormData into a plain object, dropping empty strings so optional fields stay undefined. */
export function formObject(formData: FormData): Record<string, string> {
  const out: Record<string, string> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value === "string" && value.trim() !== "") out[key] = value.trim();
  }
  return out;
}

export const isoDate = z.iso.date({ error: "Pick a valid date" });
export const money = z.coerce
  .number({ error: "Enter an amount" })
  .positive("Must be greater than zero")
  .max(1_000_000_000, "That amount is too large")
  .transform((n) => Math.round(n * 100) / 100);
export const hexColor = z.string().regex(/^#[0-9A-Fa-f]{6}$/, "Pick a colour");
