"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { trackEvent } from "@/lib/events";
import { addDays } from "@/lib/utils";
import { dbError, hexColor, invalid, isoDate, money } from "./helpers";
import type { ActionResult } from "./types";

const importKey = z.string().regex(/^[0-9a-f]{64}$/);
const kind = z.enum(["income", "expense"]);
const MAX_ROWS = 2000;

const checkSchema = z.object({
  rows: z
    .array(z.object({ key: importKey, kind, amount: money, date: isoDate, description: z.string().max(140) }))
    .min(1)
    .max(MAX_ROWS),
});

export type RowCheck = {
  /** "imported": this statement row is already saved. "similar": a hand-entered transaction looks the same. */
  duplicate: "imported" | "similar" | null;
  /** How the same description was filed last time. */
  previous: { categoryId: string | null; isTransfer: boolean } | null;
};

/** Compares statement rows with what's already saved. Changes nothing. */
export async function checkStatementRows(input: unknown): Promise<ActionResult<RowCheck[]>> {
  const parsed = checkSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { supabase } = await requireUser();
  const { rows } = parsed.data;
  const dates = rows.map((r) => r.date).sort();

  // Keys go in the URL, so ask for them in batches.
  const batches = Array.from({ length: Math.ceil(rows.length / 100) }, (_, i) => rows.slice(i * 100, (i + 1) * 100));
  const [manual, history, ...found] = await Promise.all([
    supabase
      .from("transactions")
      .select("kind, amount, occurred_on")
      .is("import_key", null)
      .gte("occurred_on", addDays(dates[0], -1))
      .lte("occurred_on", addDays(dates.at(-1)!, 1)),
    supabase
      .from("transactions")
      .select("kind, description, category_id, is_transfer")
      .not("import_key", "is", null)
      .order("created_at", { ascending: false })
      .limit(1000),
    ...batches.map((b) => supabase.from("transactions").select("import_key").in("import_key", b.map((r) => r.key))),
  ]);
  if (manual.error || history.error || found.some((f) => f.error)) {
    return dbError("Could not compare the statement with your transactions.");
  }

  const imported = new Set(found.flatMap((f) => (f.data ?? []).map((t) => t.import_key)));
  const filed = new Map<string, RowCheck["previous"]>();
  for (const t of history.data ?? []) {
    const id = `${t.kind}|${t.description}`;
    if (!filed.has(id) && (t.category_id || t.is_transfer)) filed.set(id, { categoryId: t.category_id, isTransfer: t.is_transfer });
  }

  // Each hand-entered transaction can explain only one statement row.
  const unmatched = [...(manual.data ?? [])];
  const data = rows.map((r): RowCheck => {
    const previous = filed.get(`${r.kind}|${r.description}`) ?? null;
    if (imported.has(r.key)) return { duplicate: "imported", previous };
    const i = unmatched.findIndex(
      (t) =>
        t.kind === r.kind &&
        Number(t.amount) === r.amount &&
        t.occurred_on >= addDays(r.date, -1) &&
        t.occurred_on <= addDays(r.date, 1),
    );
    if (i >= 0) unmatched.splice(i, 1);
    return { duplicate: i >= 0 ? "similar" : null, previous };
  });
  return { ok: true, data };
}

const importSchema = z
  .object({
    accountId: z.uuid().optional(),
    newAccount: z
      .object({ name: z.string().trim().min(1, "Name the account").max(60), type: z.enum(["checking", "savings", "ewallet"]), color: hexColor })
      .optional(),
    closing: z.object({ balance: z.number().min(-1_000_000_000).max(1_000_000_000), date: isoDate }).optional(),
    rows: z
      .array(
        z.object({
          key: importKey,
          kind,
          amount: money,
          date: isoDate,
          description: z.string().trim().max(140),
          categoryId: z.uuid().nullable(),
          isTransfer: z.boolean(),
        }),
      )
      .min(1, "Select at least one transaction")
      .max(MAX_ROWS),
  })
  .refine((v) => Boolean(v.accountId) !== Boolean(v.newAccount), "Choose an account");

export async function importStatement(input: unknown): Promise<ActionResult<{ inserted: number }>> {
  const parsed = importSchema.safeParse(input);
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const v = parsed.data;

  const { data, error } = await supabase.rpc("import_statement", {
    p_account_id: v.accountId,
    p_new_account: v.newAccount,
    p_closing_balance: v.closing?.balance,
    p_closing_on: v.closing?.date,
    p_rows: v.rows.map((r) => ({
      import_key: r.key,
      kind: r.kind,
      amount: r.amount,
      occurred_on: r.date,
      description: r.description,
      category_id: r.isTransfer ? null : r.categoryId,
      is_transfer: r.isTransfer,
    })),
  });
  if (error) return dbError("Could not save the import. Nothing was added.");

  const inserted = Number((data as { inserted?: number } | null)?.inserted ?? 0);
  // Counts only: no descriptions or amounts from the statement.
  await trackEvent(supabase, userId, "finance", "statement_imported", { inserted });
  revalidatePath("/", "layout");
  return { ok: true, data: { inserted } };
}
