"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { AlertTriangle, CheckCircle2, FileText, Loader2, Lock, Upload } from "lucide-react";
import { checkStatementRows, importStatement } from "@/actions/statements";
import { importKeys, parseStatement } from "@/lib/statements/parse";
import { readPdf } from "@/lib/statements/read-pdf";
import { suggest } from "@/lib/statements/suggest";
import { StatementError, type Statement } from "@/lib/statements/types";
import { cn, formatDate, formatMoney } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input, NativeSelect } from "@/components/ui/input";
import { Field } from "@/components/forms/field";

type Props = {
  currency: string;
  accounts: { id: string; name: string; transactionCount: number }[];
  categories: { id: string; name: string; kind: "income" | "expense" }[];
};

/** A category id, "" for uncategorised, or TRANSFER. */
type Choice = string;
const TRANSFER = "transfer";
const NEW_ACCOUNT = "new";
const MAX_FILE_MB = 15;

type Row = {
  key: string;
  date: string;
  kind: "income" | "expense";
  sen: number;
  description: string;
  choice: Choice;
  reason?: string;
  duplicate: "imported" | "similar" | null;
  balanceOk: boolean;
  selected: boolean;
};

type Step =
  | { name: "pick" }
  | { name: "password"; file: File; wrong: boolean }
  | { name: "review"; statement: Statement }
  | { name: "done"; inserted: number; skipped: number; from: string };

const longDate = (d: string) => formatDate(d, { day: "numeric", month: "short", year: "numeric" });

export function StatementImport({ currency, accounts, categories }: Props) {
  const uid = useId();
  const fileInput = useRef<HTMLInputElement>(null);
  const [step, setStep] = useState<Step>({ name: "pick" });
  const [rows, setRows] = useState<Row[]>([]);
  const [account, setAccount] = useState(NEW_ACCOUNT);
  const [accountName, setAccountName] = useState("");
  const [matchBalance, setMatchBalance] = useState(true);
  const [busy, setBusy] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isEmptyAccount = (id: string) => id === NEW_ACCOUNT || accounts.find((a) => a.id === id)?.transactionCount === 0;

  function chooseAccount(id: string) {
    setAccount(id);
    // A new or unused account has no balance of its own to protect.
    setMatchBalance(isEmptyAccount(id));
  }

  async function open(file: File, password?: string) {
    setError(null);
    if (file.size > MAX_FILE_MB * 1024 * 1024) return setError(`That file is larger than ${MAX_FILE_MB} MB.`);
    setBusy(true);
    try {
      const pdf = await readPdf(file, password);
      if (!pdf.ok) {
        if (pdf.reason === "unreadable") setError("That file couldn't be opened as a PDF.");
        else setStep({ name: "password", file, wrong: pdf.reason === "wrong-password" });
        return;
      }
      await review(parseStatement(pdf.items));
    } catch (e) {
      setStep({ name: "pick" });
      setError(e instanceof StatementError ? e.message : "Something went wrong while reading that statement. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  async function review(statement: Statement) {
    const keys = await importKeys(statement);
    const suggestions = suggest(statement);
    const base = statement.rows.map((r, i) => ({
      key: keys[i],
      date: r.date,
      kind: r.amount < 0 ? ("expense" as const) : ("income" as const),
      sen: Math.abs(r.amount),
      description: r.description,
      balanceOk: r.balanceOk,
    }));
    const usable = base.filter((r) => r.sen > 0);
    const checks = await checkStatementRows({
      rows: usable.map((r) => ({ key: r.key, kind: r.kind, amount: r.sen / 100, date: r.date, description: r.description })),
    });
    if (!checks.ok) throw new StatementError(checks.error);

    const byKey = new Map(usable.map((r, i) => [r.key, checks.data![i]]));
    setRows(
      base.flatMap((r, i): Row[] => {
        const check = byKey.get(r.key);
        if (!check) return []; // zero-amount rows, e.g. free parking
        const s = suggestions[i];
        const byName = categories.find((c) => c.kind === r.kind && c.name === s?.category)?.id ?? "";
        let choice = s?.category === TRANSFER ? TRANSFER : byName;
        let reason = s?.reason;
        if (check.previous) {
          const { isTransfer, categoryId } = check.previous;
          const next = isTransfer ? TRANSFER : (categoryId ?? "");
          if (next !== choice) reason = "Same as last time";
          choice = next;
        }
        return [{ ...r, choice, reason, duplicate: check.duplicate, selected: check.duplicate === null }];
      }),
    );

    const name = `${statement.label}${statement.accountNumber ? ` ${statement.accountNumber.slice(-4)}` : ""}`;
    setAccountName(name);
    chooseAccount(accounts.find((a) => a.name === name)?.id ?? NEW_ACCOUNT);
    setStep({ name: "review", statement });
  }

  async function save(statement: Statement) {
    setError(null);
    setBusy(true);
    const chosen = rows.filter((r) => r.selected);
    try {
      const res = await importStatement({
        ...(account === NEW_ACCOUNT
          ? { newAccount: { name: accountName, type: statement.accountType, color: statement.source === "maybank" ? "#F59E0B" : "#0EA5E9" } }
          : { accountId: account }),
        closing: matchBalance ? { balance: statement.closingBalance / 100, date: statement.closingDate } : undefined,
        rows: chosen.map((r) => ({
          key: r.key,
          kind: r.kind,
          amount: r.sen / 100,
          date: r.date,
          description: r.description,
          categoryId: r.choice && r.choice !== TRANSFER ? r.choice : null,
          isTransfer: r.choice === TRANSFER,
        })),
      });
      if (!res.ok) return setError(res.error);
      const inserted = res.data!.inserted;
      setStep({ name: "done", inserted, skipped: rows.length - inserted, from: chosen[0].date });
      setRows([]);
    } catch {
      setError("Could not reach the server. Check your connection and try again.");
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setRows([]);
    setError(null);
    setStep({ name: "pick" });
  }

  const update = (key: string, patch: Partial<Row>) => setRows((all) => all.map((r) => (r.key === key ? { ...r, ...patch } : r)));

  const errorBox = error && (
    <p role="alert" className="flex items-start gap-2 rounded-lg bg-danger/10 px-3 py-2 text-sm text-danger">
      <AlertTriangle className="mt-0.5 size-4 shrink-0" aria-hidden /> {error}
    </p>
  );

  if (step.name === "pick") {
    return (
      <div className="flex max-w-2xl flex-col gap-4">
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragging(false);
            const file = e.dataTransfer.files[0];
            if (file && !busy) void open(file);
          }}
          className={cn(
            "flex flex-col items-center gap-3 rounded-xl border border-dashed border-border bg-card px-6 py-12 text-center",
            dragging && "border-primary bg-primary/5",
          )}
        >
          <FileText className="size-8 text-muted-foreground" aria-hidden />
          <p className="font-medium">Drop a statement PDF here</p>
          <Button onClick={() => fileInput.current?.click()} disabled={busy}>
            {busy ? <Loader2 className="animate-spin" aria-hidden /> : <Upload aria-hidden />}
            {busy ? "Reading statement" : "Choose PDF"}
          </Button>
          <input
            ref={fileInput}
            type="file"
            accept="application/pdf,.pdf"
            aria-label="Statement PDF"
            className="sr-only"
            tabIndex={-1}
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = ""; // so the same file can be chosen again
              if (file) void open(file);
            }}
          />
        </div>
        {errorBox}
        <p className="flex items-start gap-2 text-sm text-muted-foreground">
          <Lock className="mt-0.5 size-4 shrink-0" aria-hidden />
          The PDF is read on this device and never uploaded. Only the transactions you save are stored.
        </p>
      </div>
    );
  }

  if (step.name === "password") {
    return (
      <form
        className="flex max-w-md flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          void open(step.file, String(new FormData(e.currentTarget).get("password") ?? ""));
        }}
      >
        <Field
          id={`${uid}-pw`}
          label={`Password for ${step.file.name}`}
          error={step.wrong ? "That password didn't open the file." : undefined}
          hint="Used once to open the file, and never saved."
        >
          <Input id={`${uid}-pw`} name="password" type="password" autoComplete="off" autoFocus required aria-invalid={step.wrong || undefined} />
        </Field>
        {errorBox}
        <div className="flex gap-2">
          <Button type="submit" disabled={busy}>{busy && <Loader2 className="animate-spin" aria-hidden />} Open statement</Button>
          <Button type="button" variant="ghost" onClick={reset}>Choose another file</Button>
        </div>
      </form>
    );
  }

  if (step.name === "done") {
    return (
      <Card className="max-w-lg p-6">
        <CheckCircle2 className="size-8 text-success" aria-hidden />
        <h2 className="mt-3 text-lg font-semibold" role="status">
          {step.inserted} {step.inserted === 1 ? "transaction" : "transactions"} added
        </h2>
        {step.skipped > 0 && <p className="mt-1 text-sm text-muted-foreground">{step.skipped} left out.</p>}
        <div className="mt-5 flex flex-wrap gap-2">
          <Button asChild><Link href={`/finance?from=${step.from}#transactions`}>View in Finance</Link></Button>
          <Button variant="outline" onClick={reset}>Import another</Button>
        </div>
      </Card>
    );
  }

  const { statement } = step;
  const selected = rows.filter((r) => r.selected);
  const sum = (f: (r: Row) => boolean) => selected.filter(f).reduce((s, r) => s + r.sen, 0) / 100;
  const imported = rows.filter((r) => r.duplicate === "imported").length;
  const similar = rows.filter((r) => r.duplicate === "similar").length;
  const uncategorised = selected.filter((r) => r.choice === "").length;
  const selectable = rows.filter((r) => r.duplicate !== "imported");
  const allSelected = selectable.length > 0 && selectable.every((r) => r.selected);

  return (
    <div className="flex flex-col gap-6">
      <Card>
        <CardHeader>
          <CardTitle>{statement.label} statement</CardTitle>
          <CardDescription>
            {longDate(rows[0]?.date ?? statement.closingDate)} to {longDate(statement.closingDate)} · {rows.length} transactions
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-5">
          {statement.problems.length === 0 ? (
            <p className="flex items-start gap-2 text-sm text-success">
              <CheckCircle2 className="mt-0.5 size-4 shrink-0" aria-hidden />
              Every transaction adds up to the closing balance of {formatMoney(statement.closingBalance / 100, "MYR")}.
            </p>
          ) : (
            <div className="flex items-start gap-2 rounded-lg bg-warning/10 px-3 py-2 text-sm">
              <AlertTriangle className="mt-0.5 size-4 shrink-0 text-warning" aria-hidden />
              <div>
                <p className="font-medium">Check this statement before saving</p>
                <ul>{statement.problems.map((p) => <li key={p}>{p}</li>)}</ul>
              </div>
            </div>
          )}
          {currency !== "MYR" && (
            <p className="text-sm text-warning">This statement is in MYR, but your currency is {currency}. Amounts are saved without conversion.</p>
          )}
          {imported > 0 && <p className="text-sm text-muted-foreground">{imported} already imported, so they won&apos;t be added again.</p>}
          {similar > 0 && (
            <p className="text-sm text-muted-foreground">{similar === 1 ? "1 looks like a transaction" : `${similar} look like transactions`} you entered by hand. Tick any that are separate.</p>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id={`${uid}-acc`} label="Save to account">
              <NativeSelect id={`${uid}-acc`} value={account} onChange={(e) => chooseAccount(e.target.value)}>
                <option value={NEW_ACCOUNT}>New account</option>
                {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
              </NativeSelect>
            </Field>
            {account === NEW_ACCOUNT && (
              <Field id={`${uid}-name`} label="Account name">
                <Input id={`${uid}-name`} value={accountName} maxLength={60} onChange={(e) => setAccountName(e.target.value)} />
              </Field>
            )}
          </div>
          <label className="flex items-start gap-2 text-sm">
            <input type="checkbox" className="mt-0.5 size-4 accent-primary" checked={matchBalance} onChange={(e) => setMatchBalance(e.target.checked)} />
            <span>
              Set the account balance to {formatMoney(statement.closingBalance / 100, "MYR")} on {longDate(statement.closingDate)}, as on the statement
            </span>
          </label>

          <dl className="grid grid-cols-3 gap-3 border-t border-border pt-4 text-sm">
            {[
              ["Spending", sum((r) => r.kind === "expense" && r.choice !== TRANSFER)],
              ["Income", sum((r) => r.kind === "income" && r.choice !== TRANSFER)],
              ["Transfers", sum((r) => r.choice === TRANSFER)],
            ].map(([label, value]) => (
              <div key={label}>
                <dt className="text-xs text-muted-foreground">{label}</dt>
                <dd className="font-semibold tabular-nums">{formatMoney(value as number, "MYR")}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex-row items-start justify-between gap-3">
          <div>
            <CardTitle>Transactions</CardTitle>
            <CardDescription>
              Transfers change your balances but don&apos;t count as spending or income.
              {uncategorised > 0 && ` ${uncategorised} still ${uncategorised === 1 ? "needs" : "need"} a category.`}
            </CardDescription>
          </div>
          <label className="flex shrink-0 items-center gap-2 text-sm">
            <input
              type="checkbox"
              className="size-4 accent-primary"
              checked={allSelected}
              onChange={(e) => setRows((all) => all.map((r) => (r.duplicate === "imported" ? r : { ...r, selected: e.target.checked })))}
            />
            Select all
          </label>
        </CardHeader>
        <CardContent>
          <ul className="divide-y divide-border">
            {rows.map((r) => {
              const about = `${r.description || "transaction"}, ${longDate(r.date)}`;
              const locked = r.duplicate === "imported";
              return (
                <li
                  key={r.key}
                  className={cn(
                    "grid grid-cols-[auto_1fr_auto] items-center gap-x-3 gap-y-2 py-3 md:grid-cols-[auto_4.5rem_1fr_13rem_7.5rem]",
                    !r.selected && "opacity-60",
                  )}
                >
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    aria-label={`Import ${about}`}
                    checked={r.selected}
                    disabled={locked}
                    onChange={(e) => update(r.key, { selected: e.target.checked })}
                  />
                  <span className="whitespace-nowrap text-sm text-muted-foreground">{formatDate(r.date)}</span>
                  <span
                    className={cn(
                      "whitespace-nowrap text-right text-sm font-medium tabular-nums md:order-last",
                      r.kind === "income" && r.choice !== TRANSFER && "text-success",
                    )}
                  >
                    {r.kind === "income" ? "+" : "−"}{formatMoney(r.sen / 100, "MYR")}
                  </span>
                  <div className="col-span-2 col-start-2 flex min-w-0 flex-col gap-1 md:col-span-1 md:col-start-auto">
                    <Input
                      className="h-9"
                      aria-label={`Description for ${about}`}
                      value={r.description}
                      maxLength={140}
                      disabled={!r.selected}
                      onChange={(e) => update(r.key, { description: e.target.value })}
                    />
                    {(r.duplicate || !r.balanceOk || r.reason) && (
                      <span className="flex flex-wrap gap-1.5">
                        {r.duplicate === "imported" && <Badge>Already imported</Badge>}
                        {r.duplicate === "similar" && <Badge tone="warning">Possible duplicate</Badge>}
                        {!r.balanceOk && <Badge tone="warning">Balance doesn&apos;t follow</Badge>}
                        {r.reason && <Badge>{r.reason}</Badge>}
                      </span>
                    )}
                  </div>
                  <NativeSelect
                    className="col-span-2 col-start-2 h-9 py-1 md:col-span-1 md:col-start-auto"
                    aria-label={`Category for ${about}`}
                    value={r.choice}
                    disabled={!r.selected}
                    onChange={(e) => update(r.key, { choice: e.target.value, reason: undefined })}
                  >
                    <option value="">Uncategorised</option>
                    <option value={TRANSFER}>Transfer</option>
                    {categories.filter((c) => c.kind === r.kind).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                  </NativeSelect>
                </li>
              );
            })}
          </ul>
        </CardContent>
      </Card>

      <div className="sticky bottom-20 z-20 flex flex-col gap-3 rounded-xl border border-border bg-card p-3 lg:bottom-4">
        {errorBox}
        <div className="flex flex-wrap items-center justify-end gap-2">
          <Button variant="ghost" onClick={reset} disabled={busy}>Cancel</Button>
          <Button onClick={() => void save(statement)} disabled={busy || selected.length === 0 || (account === NEW_ACCOUNT && !accountName.trim())}>
            {busy && <Loader2 className="animate-spin" aria-hidden />}
            Save {selected.length} {selected.length === 1 ? "transaction" : "transactions"}
          </Button>
        </div>
      </div>
    </div>
  );
}
