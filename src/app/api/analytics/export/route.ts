import { NextResponse, type NextRequest } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { toCsv } from "@/lib/csv";
import { trackEvent } from "@/lib/events";
import { addDays, RANGES, todayIn } from "@/lib/utils";

const query = z.object({
  module: z.enum(["finance", "wellness"]),
  range: z.enum(["7d", "30d", "90d", "all"]).default("90d"),
});

const PAGE = 1000;

/** Authenticated CSV export. RLS limits every query to the caller's own rows. */
export async function GET(request: NextRequest) {
  const parsed = query.safeParse({
    module: request.nextUrl.searchParams.get("module"),
    range: request.nextUrl.searchParams.get("range") ?? undefined,
  });
  if (!parsed.success) {
    return NextResponse.json({ error: "module must be 'finance' or 'wellness'; range 7d, 30d, 90d or all" }, { status: 400 });
  }

  const supabase = await createClient();
  const { data: claims } = await supabase.auth.getClaims();
  const userId = claims?.claims?.sub;
  if (!userId) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { data: profile } = await supabase.from("profiles").select("timezone").eq("id", userId).maybeSingle();
  const today = todayIn(profile?.timezone ?? "UTC");
  const { module, range } = parsed.data;
  const from = range === "all" ? "1900-01-01" : addDays(today, -(RANGES[range] - 1));

  let csv: string;

  if (module === "finance") {
    const [accounts, categories] = await Promise.all([
      supabase.from("accounts").select("id, name"),
      supabase.from("categories").select("id, name"),
    ]);
    const acc = new Map((accounts.data ?? []).map((a) => [a.id, a.name]));
    const cat = new Map((categories.data ?? []).map((c) => [c.id, c.name]));
    const rows: (string | number | null)[][] = [];
    for (let page = 0; ; page++) {
      const { data, error } = await supabase
        .from("transactions")
        .select("occurred_on, kind, amount, description, account_id, category_id, is_transfer")
        .gte("occurred_on", from)
        .order("occurred_on", { ascending: false })
        .order("id")
        .range(page * PAGE, page * PAGE + PAGE - 1);
      if (error) return NextResponse.json({ error: "Export failed" }, { status: 500 });
      for (const t of data ?? []) {
        rows.push([
          t.occurred_on,
          t.is_transfer ? "transfer" : t.kind,
          t.kind === "expense" ? -Number(t.amount) : Number(t.amount),
          t.description,
          acc.get(t.account_id) ?? "",
          t.category_id ? cat.get(t.category_id) ?? "" : "",
        ]);
      }
      if (!data || data.length < PAGE) break;
    }
    csv = toCsv(["date", "type", "amount", "description", "account", "category"], rows);
  } else {
    const [checkins, workouts, habits, logs] = await Promise.all([
      supabase.from("wellness_checkins").select("checkin_date, mood, energy, sleep_hours, water_ml, note").gte("checkin_date", from),
      supabase.from("workouts").select("performed_on, duration_min").gte("performed_on", from),
      supabase.from("habits").select("id").eq("archived", false),
      supabase.from("habit_logs").select("logged_date, habit_id").gte("logged_date", from),
    ]);
    if (checkins.error || workouts.error || logs.error) {
      return NextResponse.json({ error: "Export failed" }, { status: 500 });
    }
    const active = new Set((habits.data ?? []).map((h) => h.id));
    const days = new Map<string, { mood?: number; energy?: number; sleep?: number; water?: number; note?: string; habits: number; workout: number }>();
    const day = (d: string) => {
      let v = days.get(d);
      if (!v) days.set(d, (v = { habits: 0, workout: 0 }));
      return v;
    };
    for (const c of checkins.data ?? []) {
      Object.assign(day(c.checkin_date), { mood: c.mood, energy: c.energy, sleep: Number(c.sleep_hours), water: c.water_ml, note: c.note });
    }
    for (const w of workouts.data ?? []) day(w.performed_on).workout += w.duration_min;
    for (const l of logs.data ?? []) if (active.has(l.habit_id)) day(l.logged_date).habits += 1;
    const rows = [...days.entries()]
      .sort(([a], [b]) => (a < b ? 1 : -1))
      .map(([d, v]) => [d, v.mood ?? null, v.energy ?? null, v.sleep ?? null, v.water ?? null, v.habits, active.size, v.workout, v.note ?? ""]);
    csv = toCsv(["date", "mood", "energy", "sleep_hours", "water_ml", "habits_done", "habits_active", "workout_min", "note"], rows);
  }

  await trackEvent(supabase, userId, "analytics", "csv_exported", { module, range });

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="bintang-finance-${module}-${range}-${today}.csv"`,
      "Cache-Control": "private, no-store",
    },
  });
}
