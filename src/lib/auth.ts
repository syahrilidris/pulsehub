import "server-only";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import type { Tables } from "@/lib/database.types";

export type Profile = Tables<"profiles">;

/**
 * Data access entry point: returns a request-scoped Supabase client together
 * with the verified user id, or sends the visitor to /login.
 */
export async function requireUser() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const userId = data?.claims?.sub;
  if (!userId) redirect("/login");
  return { supabase, userId, email: (data.claims.email as string | undefined) ?? null };
}

export async function getProfile() {
  const ctx = await requireUser();
  let { data: profile } = await ctx.supabase.from("profiles").select("*").eq("id", ctx.userId).maybeSingle();
  if (!profile) {
    // First visit by a user who signed up elsewhere on the same Supabase project
    await ctx.supabase.rpc("pulsehub_ensure_profile");
    ({ data: profile } = await ctx.supabase.from("profiles").select("*").eq("id", ctx.userId).maybeSingle());
  }
  const fallback: Profile = {
    id: ctx.userId,
    full_name: null,
    currency: "MYR",
    timezone: "Asia/Kuala_Lumpur",
    theme: "dark",
    demo_seeded_at: null,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  };
  return { ...ctx, profile: profile ?? fallback };
}
