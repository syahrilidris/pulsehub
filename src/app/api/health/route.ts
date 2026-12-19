import { connection, NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/env";

export async function GET() {
  await connection(); // always evaluate at request time
  return NextResponse.json(
    {
      status: "ok",
      service: "bintang-finance",
      time: new Date().toISOString(),
      supabaseConfigured: isSupabaseConfigured(),
      commit: process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? null,
    },
    { headers: { "Cache-Control": "no-store" } },
  );
}
