/** One run of text on a PDF page. Coordinates are PDF points with the origin at the bottom left. */
export type TextItem = { page: number; x: number; y: number; width: number; text: string };

/** Money is held in whole sen so sums and balance checks are exact. */
export type StatementRow = {
  date: string; // YYYY-MM-DD
  time: string | null;
  description: string;
  /** The kind of entry as the statement words it, e.g. "SALE DEBIT" or "Reload". */
  type: string;
  /** Free text the payer added. Only transfers have one. */
  note: string;
  /** The other person or business. */
  party: string;
  /** Negative for money out, positive for money in. */
  amount: number;
  balance: number;
  /** False when this row's amount does not explain the change in balance. */
  balanceOk: boolean;
};

export type Statement = {
  source: "maybank" | "tng-card";
  label: string;
  accountNumber: string;
  holder: string | null;
  accountType: "checking" | "savings" | "ewallet";
  /** Oldest first. */
  rows: StatementRow[];
  openingBalance: number;
  closingBalance: number;
  closingDate: string;
  /** Reasons the rows may be incomplete. Empty when everything adds up. */
  problems: string[];
};

export class StatementError extends Error {}
