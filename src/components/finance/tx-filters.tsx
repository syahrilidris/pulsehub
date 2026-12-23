"use client";

import { useEffect, useId, useState, useTransition } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";
import { Input, NativeSelect } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";

export function TransactionFilters({
  categories,
  accounts,
}: {
  categories: { id: string; name: string }[];
  accounts: { id: string; name: string }[];
}) {
  const uid = useId();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const [pending, start] = useTransition();
  const [q, setQ] = useState(params.get("q") ?? "");

  const update = (key: string, value: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    next.delete("page");
    start(() => router.replace(`${pathname}?${next.toString()}#transactions`, { scroll: false }));
  };

  // debounce search typing
  useEffect(() => {
    if (q === (params.get("q") ?? "")) return;
    const t = setTimeout(() => update("q", q.trim()), 350);
    return () => clearTimeout(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q]);

  const hasFilters = ["q", "kind", "category", "account", "from", "to"].some((k) => params.get(k));

  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6" aria-busy={pending}>
      <div className="relative sm:col-span-2">
        <Label htmlFor={`${uid}-q`} className="sr-only">Search descriptions</Label>
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" aria-hidden />
        <Input id={`${uid}-q`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search descriptions" className="pl-9" type="search" />
      </div>
      <div>
        <Label htmlFor={`${uid}-kind`} className="sr-only">Type</Label>
        <NativeSelect id={`${uid}-kind`} value={params.get("kind") ?? ""} onChange={(e) => update("kind", e.target.value)}>
          <option value="">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
          <option value="transfer">Transfer</option>
        </NativeSelect>
      </div>
      <div>
        <Label htmlFor={`${uid}-cat`} className="sr-only">Category</Label>
        <NativeSelect id={`${uid}-cat`} value={params.get("category") ?? ""} onChange={(e) => update("category", e.target.value)}>
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </NativeSelect>
      </div>
      <div>
        <Label htmlFor={`${uid}-acc`} className="sr-only">Account</Label>
        <NativeSelect id={`${uid}-acc`} value={params.get("account") ?? ""} onChange={(e) => update("account", e.target.value)}>
          <option value="">All accounts</option>
          {accounts.map((a) => <option key={a.id} value={a.id}>{a.name}</option>)}
        </NativeSelect>
      </div>
      <div className="flex items-center gap-2">
        <Label htmlFor={`${uid}-from`} className="sr-only">From date</Label>
        <Input id={`${uid}-from`} type="date" value={params.get("from") ?? ""} onChange={(e) => update("from", e.target.value)} aria-label="From date" />
      </div>
      {hasFilters && (
        <div className="sm:col-span-2 lg:col-span-6">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => {
              setQ("");
              start(() => router.replace(`${pathname}#transactions`, { scroll: false }));
            }}
          >
            <X aria-hidden /> Clear filters
          </Button>
        </div>
      )}
    </div>
  );
}
