"use client";

import { useId, useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { contributeToGoal, createAccount, createSavingsGoal, upsertBudget } from "@/actions/finance";
import { useActionToast } from "@/hooks/use-action-toast";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input, NativeSelect } from "@/components/ui/input";
import { Field, errProps } from "@/components/forms/field";
import { ColorPicker } from "@/components/forms/color-picker";
import { TransactionForm, type TxFormData } from "@/components/forms/transaction-form";

function Submit({ pending, children }: { pending: boolean; children: React.ReactNode }) {
  return (
    <Button type="submit" disabled={pending}>
      {pending && <Loader2 className="animate-spin" aria-hidden />}
      {children}
    </Button>
  );
}

export function AddTransactionDialog({ data }: { data: TxFormData }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button><Plus aria-hidden /> Transaction</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add transaction</DialogTitle>
          <DialogDescription>Record income or an expense.</DialogDescription>
        </DialogHeader>
        <TransactionForm data={data} onDone={() => setOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

export function AddAccountDialog({ currency }: { currency: string }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const { formAction, pending, fieldError } = useActionToast(createAccount, () => setOpen(false));
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="secondary"><Plus aria-hidden /> Account</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New account</DialogTitle>
          <DialogDescription>Bank account, card, wallet or investment.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4" noValidate>
          <Field id={`${uid}-name`} label="Name" error={fieldError("name")}>
            <Input id={`${uid}-name`} name="name" maxLength={60} required {...errProps(`${uid}-name`, fieldError("name"))} />
          </Field>
          <Field id={`${uid}-type`} label="Type">
            <NativeSelect id={`${uid}-type`} name="type" defaultValue="checking">
              <option value="checking">Checking</option>
              <option value="savings">Savings</option>
              <option value="credit">Credit card</option>
              <option value="cash">Cash</option>
              <option value="ewallet">E-wallet</option>
              <option value="investment">Investment</option>
            </NativeSelect>
          </Field>
          <Field id={`${uid}-bal`} label={`Opening balance (${currency})`} error={fieldError("openingBalance")} hint="Use a negative number for money owed on a card.">
            <Input id={`${uid}-bal`} name="openingBalance" type="number" step="0.01" defaultValue="0" inputMode="decimal" />
          </Field>
          <ColorPicker name="color" defaultValue="#6366F1" />
          <Submit pending={pending}>Add account</Submit>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function BudgetDialog({
  categories,
  currency,
  trigger,
  initial,
}: {
  categories: { id: string; name: string }[];
  currency: string;
  trigger: React.ReactNode;
  initial?: { categoryId: string; monthlyLimit: number };
}) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const { formAction, pending, fieldError } = useActionToast(upsertBudget, () => setOpen(false));
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{initial ? "Edit budget" : "New budget"}</DialogTitle>
          <DialogDescription>Monthly spending limit for one category.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4" noValidate>
          <Field id={`${uid}-cat`} label="Category" error={fieldError("categoryId")}>
            <NativeSelect id={`${uid}-cat`} name="categoryId" defaultValue={initial?.categoryId ?? categories[0]?.id}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </NativeSelect>
          </Field>
          <Field id={`${uid}-limit`} label={`Monthly limit (${currency})`} error={fieldError("monthlyLimit")}>
            <Input id={`${uid}-limit`} name="monthlyLimit" type="number" min="1" step="0.01" required inputMode="decimal"
              defaultValue={initial?.monthlyLimit} {...errProps(`${uid}-limit`, fieldError("monthlyLimit"))} />
          </Field>
          <Submit pending={pending}>Save budget</Submit>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function GoalDialog({ currency }: { currency: string }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const { formAction, pending, fieldError } = useActionToast(createSavingsGoal, () => setOpen(false));
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="secondary"><Plus aria-hidden /> Goal</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>New savings goal</DialogTitle>
          <DialogDescription>Set a target and track your progress.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="grid gap-4 sm:grid-cols-2" noValidate>
          <Field id={`${uid}-name`} label="Goal" className="sm:col-span-2" error={fieldError("name")}>
            <Input id={`${uid}-name`} name="name" maxLength={60} required {...errProps(`${uid}-name`, fieldError("name"))} />
          </Field>
          <Field id={`${uid}-target`} label={`Target (${currency})`} error={fieldError("targetAmount")}>
            <Input id={`${uid}-target`} name="targetAmount" type="number" min="1" step="0.01" required inputMode="decimal" {...errProps(`${uid}-target`, fieldError("targetAmount"))} />
          </Field>
          <Field id={`${uid}-current`} label={`Saved so far (${currency})`}>
            <Input id={`${uid}-current`} name="currentAmount" type="number" min="0" step="0.01" defaultValue="0" inputMode="decimal" />
          </Field>
          <Field id={`${uid}-date`} label="Target date (optional)" className="sm:col-span-2">
            <Input id={`${uid}-date`} name="targetDate" type="date" />
          </Field>
          <div className="sm:col-span-2"><ColorPicker name="color" defaultValue="#22C55E" /></div>
          <div className="sm:col-span-2"><Submit pending={pending}>Add goal</Submit></div>
        </form>
      </DialogContent>
    </Dialog>
  );
}

export function ContributeDialog({ goalId, goalName, currency }: { goalId: string; goalName: string; currency: string }) {
  const uid = useId();
  const [open, setOpen] = useState(false);
  const { formAction, pending, fieldError } = useActionToast(contributeToGoal, () => setOpen(false));
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm" variant="outline" aria-label={`Add money to ${goalName}`}><Plus aria-hidden /> Add</Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Add to {goalName}</DialogTitle>
          <DialogDescription>Record money you set aside for this goal.</DialogDescription>
        </DialogHeader>
        <form action={formAction} className="flex flex-col gap-4" noValidate>
          <input type="hidden" name="goalId" value={goalId} />
          <Field id={`${uid}-amt`} label={`Amount (${currency})`} error={fieldError("amount")}>
            <Input id={`${uid}-amt`} name="amount" type="number" min="0.01" step="0.01" required inputMode="decimal" {...errProps(`${uid}-amt`, fieldError("amount"))} />
          </Field>
          <Submit pending={pending}>Add contribution</Submit>
        </form>
      </DialogContent>
    </Dialog>
  );
}
