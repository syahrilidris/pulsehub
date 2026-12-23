import { isMaybank, parseMaybank } from "./maybank.ts";
import { isTngCard, parseTngCard } from "./tng-card.ts";
import { StatementError, type Statement, type TextItem } from "./types.ts";

export function parseStatement(items: TextItem[]): Statement {
  if (!items.some((i) => i.text.trim())) {
    throw new StatementError("This PDF is a scan or photo, so there's no text to read. Use the PDF downloaded from your bank.");
  }
  if (isMaybank(items)) return parseMaybank(items);
  if (isTngCard(items)) return parseTngCard(items);
  if (items.some((i) => /e-?wallet|tng digital/i.test(i.text))) {
    throw new StatementError("Touch 'n Go eWallet statements aren't supported yet. Only Touch 'n Go card statements are.");
  }
  throw new StatementError("This doesn't look like a Maybank account statement or a Touch 'n Go card statement.");
}

/**
 * A stable fingerprint per row, so importing the same statement again finds the same rows.
 * Identical rows (same day, amount and resulting balance) are told apart by their order.
 */
export async function importKeys(s: Statement): Promise<string[]> {
  const seen = new Map<string, number>();
  return Promise.all(
    s.rows.map(async (r) => {
      const base = [s.source, s.accountNumber, r.date, r.time ?? "", r.amount, r.balance].join("|");
      const n = (seen.get(base) ?? 0) + 1;
      seen.set(base, n);
      const digest = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${base}|${n}`));
      return Array.from(new Uint8Array(digest), (b) => b.toString(16).padStart(2, "0")).join("");
    }),
  );
}
