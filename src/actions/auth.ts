"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import type { ActionResult } from "./types";

const credentials = z.object({
  email: z.email("Enter a valid email address").max(254),
  password: z.string().min(8, "Use at least 8 characters").max(72),
});

const registration = credentials.extend({
  fullName: z.string().trim().min(1, "Enter your name").max(120),
  currency: z.enum(["MYR", "USD", "SGD", "EUR", "GBP", "IDR", "AUD", "JPY"]).default("MYR"),
  timezone: z.string().min(1).max(64).default("Asia/Kuala_Lumpur"),
});

/** Only allow same-site relative redirects. */
function safeNext(value: FormDataEntryValue | null): string {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : "/";
}

async function siteOrigin(): Promise<string> {
  const h = await headers();
  const host = h.get("x-forwarded-host") ?? h.get("host");
  const proto = h.get("x-forwarded-proto") ?? (host?.startsWith("localhost") ? "http" : "https");
  if (host) return `${proto}://${host}`;
  return process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
}

export async function signIn(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = credentials.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const supabase = await createClient();
  const { error } = await supabase.auth.signInWithPassword(parsed.data);
  if (error) {
    return { ok: false, error: error.message === "Email not confirmed" ? "Confirm your email first, then sign in." : "Incorrect email or password." };
  }
  redirect(safeNext(formData.get("next")));
}

export async function signUp(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = registration.safeParse({
    email: formData.get("email"),
    password: formData.get("password"),
    fullName: formData.get("fullName"),
    currency: formData.get("currency") || undefined,
    timezone: formData.get("timezone") || undefined,
  });
  if (!parsed.success) {
    return { ok: false, error: "Check the highlighted fields", fieldErrors: z.flattenError(parsed.error).fieldErrors };
  }

  const { email, password, fullName, currency, timezone } = parsed.data;
  const supabase = await createClient();
  const { data, error } = await supabase.auth.signUp({
    email,
    password,
    options: {
      emailRedirectTo: `${await siteOrigin()}/auth/callback?next=/`,
      data: { app: "pulsehub", full_name: fullName, currency, timezone },
    },
  });
  if (error) return { ok: false, error: error.message };

  // With email confirmation turned off, Supabase returns a session right away.
  if (data.session) redirect("/?welcome=1");
  // Supabase answers a sign-up for an existing email with a user that has no
  // identities and sends no email. This happens for people who already have an
  // account in another app on the same Supabase project.
  if (data.user && data.user.identities?.length === 0) {
    return {
      ok: false,
      error: "An account with this email already exists. Sign in with your existing password instead.",
    };
  }
  return { ok: true, message: "Check your inbox to confirm your email, then sign in." };
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  redirect("/login");
}
