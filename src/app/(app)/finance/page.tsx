import { Suspense } from "react";
import Link from "next/link";
import type { Metadata } from "next";
import { ChevronLeft, ChevronRight, Download, Pencil, PiggyBank, Plus, Receipt, Target, Upload, Wallet } from "lucide-react";
import { getFinance, parseTxFilters, TX_PAGE_SIZE } from "@/lib/data";
import { cn, formatDate, formatMoney } from "@/lib/utils";
import { PageHeader } from "@/components/page-header";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ProgressBar } from "@/components/ui/progress";
import { PageSkeleton, Skeleton } from "@/components/ui/skeleton";
import { EmptyState } from "@/components/empty-state";
import { IncomeExpenseChart } from "@/components/charts/charts";
import { AddAccountDialog, AddTransactionDialog, BudgetDialog, ContributeDialog, GoalDialog } from "@/components/finance/dialogs";
import { DeleteButton } from "@/components/finance/delete-button";
import { TransactionFilters } from "@/components/finance/tx-filters";

export const metadata: Metadata = { title: "Finance" };

type SP = Record<string, string | string[] | undefined>;

export default function FinancePage({ searchParams }: { searchParams: Promise<SP> }) {
  return (
    <Suspense
      fallback={
        <>
          <PageHeader title="Finance" description="Accounts, budgets, transactions and goals." />
          <PageSkeleton cards={4} panels={2} />
        </>
      }
    >
      <Finance searchParams={searchParams} />
    </Suspense>
  );
}

const TYPE_LABEL: Record<string, string> = {
  checking: "Checking",
  savings: "Savings",
  credit: "Credit card",
  cash: "Cash",
  investment: "Investment",
  ewallet: "E-wallet",
};

function budgetTone(pct: number) {
  return pct > 100 ? "danger" : pct >= 85 ? "warning" : "success";
}

async function Finance({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const filters = parseTxFilters(sp);
  const f = await getFinance(filters);
  const cur = f.currency;
  const pages = Math.max(1, Math.ceil(f.total / TX_PAGE_SIZE));
  const pageHref = (p: number) => {
    const next = new URLSearchParams();
    for (const [k, v] of Object.entries(sp)) if (typeof v === "string" && k !== "page") next.set(k, v);
    if (p > 1) next.set("page", String(p));
    const qs = next.toString();
    return `/finance${qs ? `?${qs}` : ""}#transactions`;
  };
  const txFormData = { currency: cur, today: f.today, accounts: f.accounts, categories: f.categories };
  const expenseCats = f.categories.filter((c) => c.kind === "expense");
  const budgeted = new Set(f.budgets.map((b) => b.category_id));
  const unbudgeted = expenseCats.filter((c) => !budgeted.has(c.id));

  return (
    <>
      <PageHeader
        title="Finance"
        description="Accounts, budgets, transactions and goals."
        actions={
          <>
            <Button asChild variant="outline">
              <a href="/api/analytics/export?module=finance&range=90d" download>
                <Download aria-hidden /> Export CSV
              </a>
            </Button>
            <Button asChild variant="outline">
              <Link href="/finance/import"><Upload aria-hidden /> Import statement</Link>
            </Button>
            <AddAccountDialog currency={cur} />
            <AddTransactionDialog data={txFormData} />
          </>
        }
      />

      <div className="flex flex-col gap-6">
        <section aria-label="Accounts">
          {f.accounts.length === 0 ? (
            <EmptyState icon={Wallet} title="No accounts yet" description="Add your first account to start tracking." />
          ) : (
            <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {f.accounts.map((a) => (
                <li key={a.id}>
                  <Card className="relative overflow-hidden p-5">
                    <span aria-hidden className="absolute inset-x-0 top-0 h-1" style={{ background: a.color }} />
                    <div className="flex items-center justify-between">
                      <p className="truncate text-sm font-medium">{a.name}</p>
                      <Badge>{TYPE_LABEL[a.type] ?? a.type}</Badge>
                    </div>
                    <p className={cn("mt-3 text-2xl font-semibold tabular-nums", a.balance < 0 && "text-danger")}>
                      {formatMoney(a.balance, cur)}
                    </p>
                    <p className="mt-1 text-xs text-muted-foreground">{a.transactionCount} transactions</p>
                  </Card>
                </li>
              ))}
            </ul>
          )}
        </section>

        <div className="grid gap-6 xl:grid-cols-5">
          <Card className="xl:col-span-3">
            <CardHeader>
              <CardTitle>Income vs expenses</CardTitle>
              <CardDescription>Last 6 months</CardDescription>
            </CardHeader>
            <CardContent>
              <IncomeExpenseChart data={f.monthly} currency={cur} />
            </CardContent>
          </Card>

          <Card className="xl:col-span-2">
            <CardHeader className="flex-row items-start justify-between">
              <div>
                <CardTitle>Budgets this month</CardTitle>
                <CardDescription>Warning from 85%, alert over 100%</CardDescription>
              </div>
              {unbudgeted.length > 0 && (
                <BudgetDialog
                  categories={unbudgeted}
                  currency={cur}
                  trigger={<Button size="sm" variant="secondary"><Plus aria-hidden /> Budget</Button>}
                />
              )}
            </CardHeader>
            <CardContent>
              {f.budgets.length === 0 ? (
                <EmptyState icon={Target} title="No budgets" description="Set a monthly limit for a spending category." />
              ) : (
                <ul className="flex flex-col gap-4">
                  {f.budgets.map((b) => {
                    const tone = budgetTone(b.pct);
                    return (
                      <li key={b.budget_id}>
                        <div className="mb-1.5 flex items-center gap-2 text-sm">
                          <span aria-hidden className="size-2.5 rounded-full" style={{ background: b.color }} />
                          <span className="flex-1 truncate font-medium">{b.category_name}</span>
                          {tone !== "success" && (
                            <Badge tone={tone}>{tone === "danger" ? "Over budget" : "Near limit"}</Badge>
                          )}
                          <BudgetDialog
                            categories={[{ id: b.category_id, name: b.category_name }]}
                            currency={cur}
                            initial={{ categoryId: b.category_id, monthlyLimit: b.monthly_limit }}
                            trigger={
                              <button type="button" aria-label={`Edit ${b.category_name} budget`} className="rounded-md p-1.5 text-muted-foreground hover:bg-muted hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
                                <Pencil className="size-3.5" aria-hidden />
                              </button>
                            }
                          />
                          <DeleteButton kind="budget" id={b.budget_id} label={`Delete ${b.category_name} budget`} />
                        </div>
                        <ProgressBar value={b.pct} tone={tone} label={`${b.category_name}: ${b.pct}% of budget used`} />
                        <p className="mt-1 text-xs tabular-nums text-muted-foreground">
                          {formatMoney(b.spent, cur)} of {formatMoney(b.monthly_limit, cur)} · {b.pct}%
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-6 xl:grid-cols-3">
          <Card id="transactions" className="scroll-mt-20 xl:col-span-2">
            <CardHeader>
              <CardTitle>Transactions</CardTitle>
              <CardDescription>{f.total} matching</CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col gap-4">
              <Suspense fallback={<Skeleton className="h-10" />}>
                <TransactionFilters categories={f.categories} accounts={f.accounts} />
              </Suspense>
              {f.transactions.length === 0 ? (
                <EmptyState icon={Receipt} title="No transactions found" description="Try different filters, or add a transaction." />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[560px] text-sm">
                    <caption className="sr-only">Transactions, page {filters.page} of {pages}</caption>
                    <thead>
                      <tr className="border-b border-border text-left text-xs text-muted-foreground">
                        <th scope="col" className="py-2 pr-3 font-medium">Date</th>
                        <th scope="col" className="py-2 pr-3 font-medium">Description</th>
                        <th scope="col" className="py-2 pr-3 font-medium">Category</th>
                        <th scope="col" className="py-2 pr-3 font-medium">Account</th>
                        <th scope="col" className="py-2 pr-3 text-right font-medium">Amount</th>
                        <th scope="col" className="py-2"><span className="sr-only">Actions</span></th>
                      </tr>
                    </thead>
                    <tbody>
                      {f.transactions.map((t) => (
                        <tr key={t.id} className="border-b border-border last:border-0">
                          <td className="whitespace-nowrap py-2.5 pr-3 text-muted-foreground">{formatDate(t.occurred_on)}</td>
                          <td className="max-w-[220px] truncate py-2.5 pr-3">{t.description || "—"}</td>
                          <td className="py-2.5 pr-3">
                            <span className="inline-flex items-center gap-1.5">
                              <span aria-hidden className="size-2 rounded-full" style={{ background: t.category?.color ?? "#94A3B8" }} />
                              {t.is_transfer ? "Transfer" : (t.category?.name ?? "Uncategorised")}
                            </span>
                          </td>
                          <td className="py-2.5 pr-3 text-muted-foreground">{t.account}</td>
                          <td className={cn("whitespace-nowrap py-2.5 pr-3 text-right font-medium tabular-nums", t.kind === "income" && !t.is_transfer && "text-success")}>
                            {t.kind === "income" ? "+" : "−"}{formatMoney(t.amount, cur)}
                          </td>
                          <td className="py-2.5 text-right">
                            <DeleteButton kind="transaction" id={t.id} label={`Delete ${t.description || "transaction"} on ${formatDate(t.occurred_on)}`} />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {pages > 1 && (
                <nav aria-label="Transactions pages" className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">Page {filters.page} of {pages}</span>
                  <div className="flex gap-2">
                    {filters.page > 1 ? (
                      <Button asChild variant="outline" size="sm"><Link href={pageHref(filters.page - 1)} scroll={false}><ChevronLeft aria-hidden /> Previous</Link></Button>
                    ) : (
                      <Button variant="outline" size="sm" disabled><ChevronLeft aria-hidden /> Previous</Button>
                    )}
                    {filters.page < pages ? (
                      <Button asChild variant="outline" size="sm"><Link href={pageHref(filters.page + 1)} scroll={false}>Next <ChevronRight aria-hidden /></Link></Button>
                    ) : (
                      <Button variant="outline" size="sm" disabled>Next <ChevronRight aria-hidden /></Button>
                    )}
                  </div>
                </nav>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex-row items-start justify-between">
              <div>
                <CardTitle>Savings goals</CardTitle>
                <CardDescription>Progress toward your targets</CardDescription>
              </div>
              <GoalDialog currency={cur} />
            </CardHeader>
            <CardContent>
              {f.goals.length === 0 ? (
                <EmptyState icon={PiggyBank} title="No goals yet" description="Create a goal like an emergency fund or a trip." />
              ) : (
                <ul className="flex flex-col gap-5">
                  {f.goals.map((g) => {
                    const pct = (g.current_amount / g.target_amount) * 100;
                    return (
                      <li key={g.id}>
                        <div className="mb-1.5 flex items-center gap-2">
                          <span aria-hidden className="size-2.5 rounded-full" style={{ background: g.color }} />
                          <span className="flex-1 truncate text-sm font-medium">{g.name}</span>
                          <ContributeDialog goalId={g.id} goalName={g.name} currency={cur} />
                          <DeleteButton kind="goal" id={g.id} label={`Delete ${g.name} goal`} />
                        </div>
                        <ProgressBar value={pct} tone={pct >= 100 ? "success" : "default"} label={`${g.name}: ${Math.round(pct)}% saved`} />
                        <p className="mt-1 flex justify-between text-xs tabular-nums text-muted-foreground">
                          <span>{formatMoney(g.current_amount, cur)} of {formatMoney(g.target_amount, cur)}</span>
                          <span>{g.target_date ? `by ${formatDate(g.target_date, { month: "short", year: "numeric" })}` : `${Math.round(pct)}%`}</span>
                        </p>
                      </li>
                    );
                  })}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </>
  );
}
