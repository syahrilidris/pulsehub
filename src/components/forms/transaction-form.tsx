"use client";

import { useId, useRef, useState } from "react";
import { Loader2 } from "lucide-react";
import { createTransaction } from "@/actions/finance";
import { useActionToast } from "@/hooks/use-action-toast";
import { Button } from "@/components/ui/button";
import { Input, NativeSelect } from "@/components/ui/input";
import { Field, errProps } from "./field";

export type TxFormData = {
  currency: string;
  today: string;
  accounts: { id: string; name: string }[];
  categories: { id: string; name: string; kind: "income" | "expense" }[];
};

export function TransactionForm({ data, onDone }: { data: TxFormData; onDone?: () => void }) {
  const uid = useId();
  const formRef = useRef<HTMLFormElement>(null);
  const [kind, setKind] = useState<"expense" | "income">("expense");
  const { formAction, pending, fieldError } = useActionToast(createTransaction, () => {
    formRef.current?.reset();
    setKind("expense");
    onDone?.();
  });
  const cats = data.categories.filter((c) => c.kind === kind);

  if (data.accounts.length === 0) {
    return <p className="text-sm text-muted-foreground">Add an account on the Finance page first.</p>;
  }

  return (
    <form ref={formRef} action={formAction} className="grid gap-4 sm:grid-cols-2" noValidate>
      <fieldset className="sm:col-span-2">
        <legend className="mb-1.5 text-xs font-medium text-muted-foreground">Type</legend>
        <div className="grid grid-cols-2 gap-2" role="radiogroup">
          {(["expense", "income"] as const).map((k) => (
            <label
              key={k}
              className="flex cursor-pointer items-center justify-center rounded-lg border border-border px-3 py-2 text-sm font-medium capitalize has-[:checked]:border-primary has-[:checked]:bg-primary/10 has-[:checked]:text-primary has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ring"
            >
              <input
                type="radio"
                name="kind"
                value={k}
                checked={kind === k}
                onChange={() => setKind(k)}
                className="sr-only"
              />
              {k}
            </label>
          ))}
        </div>
      </fieldset>
      <Field id={`${uid}-amount`} label={`Amount (${data.currency})`} error={fieldError("amount")}>
        <Input
          id={`${uid}-amount`}
          name="amount"
          type="number"
          inputMode="decimal"
          step="0.01"
          min="0.01"
          required
          placeholder="0.00"
          {...errProps(`${uid}-amount`, fieldError("amount"))}
        />
      </Field>
      <Field id={`${uid}-date`} label="Date" error={fieldError("occurredOn")}>
        <Input id={`${uid}-date`} name="occurredOn" type="date" defaultValue={data.today} max={data.today} required />
      </Field>
      <Field id={`${uid}-account`} label="Account" error={fieldError("accountId")}>
        <NativeSelect id={`${uid}-account`} name="accountId" defaultValue={data.accounts[0]?.id}>
          {data.accounts.map((a) => (
            <option key={a.id} value={a.id}>{a.name}</option>
          ))}
        </NativeSelect>
      </Field>
      <Field id={`${uid}-category`} label="Category">
        <NativeSelect id={`${uid}-category`} name="categoryId" key={kind} defaultValue={cats[0]?.id ?? ""}>
          <option value="">Uncategorised</option>
          {cats.map((c) => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </NativeSelect>
      </Field>
      <Field id={`${uid}-desc`} label="Description" className="sm:col-span-2" error={fieldError("description")}>
        <Input id={`${uid}-desc`} name="description" maxLength={140} placeholder="e.g. Groceries at the market" />
      </Field>
      <div className="sm:col-span-2">
        <Button type="submit" disabled={pending} className="w-full">
          {pending && <Loader2 className="animate-spin" aria-hidden />}
          Save transaction
        </Button>
      </div>
    </form>
  );
}
