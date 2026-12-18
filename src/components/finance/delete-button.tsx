"use client";

import { useTransition } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";
import { deleteBudget, deleteSavingsGoal, deleteTransaction } from "@/actions/finance";

const ACTIONS = { transaction: deleteTransaction, budget: deleteBudget, goal: deleteSavingsGoal };

export function DeleteButton({ kind, id, label }: { kind: keyof typeof ACTIONS; id: string; label: string }) {
  const [pending, start] = useTransition();
  return (
    <button
      type="button"
      disabled={pending}
      aria-label={label}
      onClick={() =>
        start(async () => {
          const res = await ACTIONS[kind](id);
          if (res.ok) toast.success(res.message);
          else toast.error(res.error);
        })
      }
      className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50"
    >
      <Trash2 className="size-4" aria-hidden />
    </button>
  );
}
