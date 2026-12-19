import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database, Json } from "@/lib/database.types";

export type EventModule = "finance" | "wellness" | "analytics" | "system";

/** Records a product analytics event. Never throws: tracking must not break a mutation. */
export async function trackEvent(
  supabase: SupabaseClient<Database>,
  userId: string,
  module: EventModule,
  eventName: string,
  properties: Record<string, Json> = {},
) {
  try {
    await supabase.from("analytics_events").insert({ user_id: userId, module, event_name: eventName, properties });
  } catch {
    // ignore
  }
}
