"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { requireUser } from "@/lib/auth";
import { trackEvent } from "@/lib/events";
import { dbError, formObject, hexColor, invalid, isoDate, money } from "./helpers";
import type { ActionResult } from "./types";

function refresh() {
  revalidatePath("/", "layout");
}

const transactionSchema = z.object({
  accountId: z.uuid("Choose an account"),
  categoryId: z.uuid().optional(),
  kind: z.enum(["income", "expense"]),
  amount: money,
  description: z.string().max(140).default(""),
  occurredOn: isoDate,
});

export async function createTransaction(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = transactionSchema.safeParse(formObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const t = parsed.data;

  const { error } = await supabase.from("transactions").insert({
    user_id: userId,
    account_id: t.accountId,
    category_id: t.categoryId ?? null,
    kind: t.kind,
    amount: t.amount,
    description: t.description,
    occurred_on: t.occurredOn,
  });
  if (error) return dbError("Could not save the transaction.");

  await trackEvent(supabase, userId, "finance", "transaction_created", { kind: t.kind, amount: t.amount });
  refresh();
  return { ok: true, message: `${t.kind === "income" ? "Income" : "Expense"} added` };
}

export async function deleteTransaction(id: string): Promise<ActionResult> {
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return dbError("Unknown transaction");
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("transactions").delete().eq("id", parsed.data).eq("user_id", userId);
  if (error) return dbError("Could not delete the transaction.");
  await trackEvent(supabase, userId, "finance", "transaction_deleted");
  refresh();
  return { ok: true, message: "Transaction deleted" };
}

const accountSchema = z.object({
  name: z.string().min(1, "Enter a name").max(60),
  type: z.enum(["checking", "savings", "credit", "cash", "investment", "ewallet"]),
  openingBalance: z.coerce.number().min(-1_000_000_000).max(1_000_000_000).default(0),
  color: hexColor.default("#6366F1"),
});

export async function createAccount(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = accountSchema.safeParse(formObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const a = parsed.data;
  const { error } = await supabase.from("accounts").insert({
    user_id: userId,
    name: a.name,
    type: a.type,
    opening_balance: a.openingBalance,
    color: a.color,
  });
  if (error) return dbError("Could not create the account.");
  await trackEvent(supabase, userId, "finance", "account_created", { type: a.type });
  refresh();
  return { ok: true, message: "Account added" };
}

const budgetSchema = z.object({
  categoryId: z.uuid("Choose a category"),
  monthlyLimit: money,
});

export async function upsertBudget(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = budgetSchema.safeParse(formObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const { error } = await supabase
    .from("budgets")
    .upsert(
      { user_id: userId, category_id: parsed.data.categoryId, monthly_limit: parsed.data.monthlyLimit },
      { onConflict: "user_id,category_id" },
    );
  if (error) return dbError("Could not save the budget.");
  await trackEvent(supabase, userId, "finance", "budget_saved", { limit: parsed.data.monthlyLimit });
  refresh();
  return { ok: true, message: "Budget saved" };
}

export async function deleteBudget(id: string): Promise<ActionResult> {
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return dbError("Unknown budget");
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("budgets").delete().eq("id", parsed.data).eq("user_id", userId);
  if (error) return dbError("Could not delete the budget.");
  refresh();
  return { ok: true, message: "Budget removed" };
}

const goalSchema = z.object({
  name: z.string().min(1, "Enter a name").max(60),
  targetAmount: money,
  currentAmount: z.coerce.number().min(0).max(1_000_000_000).default(0),
  targetDate: isoDate.optional(),
  color: hexColor.default("#22C55E"),
});

export async function createSavingsGoal(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = goalSchema.safeParse(formObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const g = parsed.data;
  const { error } = await supabase.from("savings_goals").insert({
    user_id: userId,
    name: g.name,
    target_amount: g.targetAmount,
    current_amount: g.currentAmount,
    target_date: g.targetDate ?? null,
    color: g.color,
  });
  if (error) return dbError("Could not create the goal.");
  await trackEvent(supabase, userId, "finance", "goal_created", { target: g.targetAmount });
  refresh();
  return { ok: true, message: "Savings goal added" };
}

const contributionSchema = z.object({ goalId: z.uuid(), amount: money });

export async function contributeToGoal(_prev: ActionResult, formData: FormData): Promise<ActionResult> {
  const parsed = contributionSchema.safeParse(formObject(formData));
  if (!parsed.success) return invalid(parsed.error);
  const { supabase, userId } = await requireUser();
  const { data: goal, error: readError } = await supabase
    .from("savings_goals")
    .select("current_amount")
    .eq("id", parsed.data.goalId)
    .eq("user_id", userId)
    .single();
  if (readError || !goal) return dbError("Goal not found.");
  const next = Math.round((Number(goal.current_amount) + parsed.data.amount) * 100) / 100;
  const { error } = await supabase
    .from("savings_goals")
    .update({ current_amount: next })
    .eq("id", parsed.data.goalId)
    .eq("user_id", userId);
  if (error) return dbError("Could not update the goal.");
  await trackEvent(supabase, userId, "finance", "goal_contribution", { amount: parsed.data.amount });
  refresh();
  return { ok: true, message: "Contribution added" };
}

export async function deleteSavingsGoal(id: string): Promise<ActionResult> {
  const parsed = z.uuid().safeParse(id);
  if (!parsed.success) return dbError("Unknown goal");
  const { supabase, userId } = await requireUser();
  const { error } = await supabase.from("savings_goals").delete().eq("id", parsed.data).eq("user_id", userId);
  if (error) return dbError("Could not delete the goal.");
  refresh();
  return { ok: true, message: "Goal removed" };
}
