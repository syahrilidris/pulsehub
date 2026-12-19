import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export const CURRENCIES = ["MYR", "USD", "SGD", "EUR", "GBP", "IDR", "AUD", "JPY"] as const;
export type Currency = (typeof CURRENCIES)[number];

export function formatMoney(value: number | null | undefined, currency = "MYR", compact = false) {
  const n = Number(value ?? 0);
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency,
    notation: compact ? "compact" : "standard",
    maximumFractionDigits: compact ? 1 : 2,
    minimumFractionDigits: compact ? 0 : 2,
  }).format(n);
}

export function formatNumber(value: number | null | undefined, digits = 1) {
  if (value === null || value === undefined || Number.isNaN(Number(value))) return "–";
  return new Intl.NumberFormat("en-US", { maximumFractionDigits: digits }).format(Number(value));
}

/** YYYY-MM-DD for "now" in the given IANA timezone. */
export function todayIn(timezone: string): string {
  try {
    return new Intl.DateTimeFormat("en-CA", { timeZone: timezone }).format(new Date());
  } catch {
    return new Date().toISOString().slice(0, 10);
  }
}

export function addDays(isoDate: string, days: number): string {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

export function formatDate(isoDate: string, opts: Intl.DateTimeFormatOptions = { month: "short", day: "numeric" }) {
  return new Intl.DateTimeFormat("en-US", { ...opts, timeZone: "UTC" }).format(new Date(`${isoDate.slice(0, 10)}T00:00:00Z`));
}

export const RANGES = { "7d": 7, "30d": 30, "90d": 90 } as const;
export type RangeKey = keyof typeof RANGES;

export function parseRange(value: unknown): RangeKey {
  return value === "7d" || value === "90d" ? value : "30d";
}

export function describeCorrelation(r: number | null | undefined): string {
  if (r === null || r === undefined) return "Not enough data";
  const a = Math.abs(r);
  const strength = a >= 0.6 ? "Strong" : a >= 0.3 ? "Moderate" : a >= 0.1 ? "Weak" : "No clear";
  if (strength === "No clear") return "No clear relationship";
  return `${strength} ${r > 0 ? "positive" : "negative"} relationship`;
}
