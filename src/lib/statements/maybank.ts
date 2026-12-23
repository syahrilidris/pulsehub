import { StatementError, type Statement, type StatementRow, type TextItem } from "./types.ts";

const DATE = /^(\d{2})\/(\d{2})\/(\d{2})$/;
const AMOUNT = /^([\d,]*\.\d{2})([+-])$/;
const BALANCE = /^([\d,]*\.\d{2})(DR)?$/;

const sen = (s: string) => Math.round(Number(s.replace(/,/g, "")) * 100);

function isoDate(s: string) {
  const m = DATE.exec(s);
  return m ? `20${m[3]}-${m[2]}-${m[1]}` : null;
}

export function isMaybank(items: TextItem[]) {
  const has = (re: RegExp) => items.some((i) => re.test(i.text));
  return has(/maybank/i) && has(/STATEMENT BALANCE/) && has(/BEGINNING BALANCE/);
}

/** Groups a page's items into lines, top to bottom, each ordered left to right. */
function toLines(items: TextItem[]) {
  const lines: TextItem[][] = [];
  for (const item of [...items].sort((a, b) => b.y - a.y || a.x - b.x)) {
    const line = lines.at(-1);
    if (line && Math.abs(line[0].y - item.y) < 2) line.push(item);
    else lines.push([item]);
  }
  return lines.map((l) => l.sort((a, b) => a.x - b.x));
}

/** Payment references such as "T000011112222" or "0a1b2c3d-4e5f-6a7b-": one long token with several digits. */
const isReference = (s: string) => /^[\w-]{8,}$/.test(s) && (s.match(/\d/g)?.length ?? 0) >= 4;
/** "SOMEWHERE, MY" or "EXAMPLE.COMUS": where a card was used, not what it paid for. */
const isPlace = (s: string) => /,\s*[A-Z]{2}$/.test(s) || /\.COM[A-Z]{2}$/.test(s);

function describe(type: string, details: string[]) {
  const seen = new Set<string>();
  const lines = details
    .map((d) => d.replace(/\s*\*$/, "").replace(/\s+/g, " ").trim())
    .filter((d) => d && d !== type && !isReference(d) && !seen.has(d) && seen.add(d));
  const party = lines.find((l) => !isPlace(l)) ?? "";
  const isTransfer = /TRANSFER|TFR/.test(type);
  const note = isTransfer ? lines.filter((l) => l !== party).join(" ") : "";
  const fallback = type.charAt(0) + type.slice(1).toLowerCase();
  return { party, note, description: [party || fallback, note].filter(Boolean).join(" · ").slice(0, 140) };
}

/** Maybank savings and current account statements downloaded from Maybank2u. */
export function parseMaybank(items: TextItem[]): Statement {
  type Raw = { date: string; type: string; details: string[]; amount: number; balance: number };
  const raw: Raw[] = [];
  const totals: { opening?: number; closing?: number; credit?: number; debit?: number } = {};
  const problems: string[] = [];

  for (const page of new Set(items.map((i) => i.page))) {
    const lines = toLines(items.filter((i) => i.page === page));
    const start = lines.findIndex((l) => l.some((i) => i.text.trim() === "TRANSACTION DESCRIPTION"));
    if (start < 0) continue;
    for (const line of lines.slice(start + 1)) {
      const texts = line.map((i) => i.text.trim());
      const joined = texts.join(" ");
      if (/^Perhati?on/i.test(joined)) break; // footnotes

      const total = /^(BEGINNING BALANCE|ENDING BALANCE|TOTAL CREDIT|TOTAL DEBIT)\b/.exec(joined);
      if (total) {
        const m = BALANCE.exec(texts.at(-1)!);
        if (!m) continue;
        const value = sen(m[1]) * (m[2] ? -1 : 1);
        if (total[1] === "BEGINNING BALANCE") totals.opening ??= value;
        else if (total[1] === "ENDING BALANCE") totals.closing = value;
        else if (total[1] === "TOTAL CREDIT") totals.credit = value;
        else totals.debit = value;
        continue;
      }

      const date = isoDate(texts[0]);
      if (date) {
        const amount = AMOUNT.exec(texts.at(-2) ?? "");
        const balance = BALANCE.exec(texts.at(-1)!);
        if (!amount || !balance) {
          problems.push(`One line dated ${texts[0]} could not be read.`);
          continue;
        }
        raw.push({
          date,
          type: texts.slice(1, -2).join(" "),
          details: [],
          // The sign is the only reliable direction: "TRANSFER FROM A/C" is money out.
          amount: sen(amount[1]) * (amount[2] === "-" ? -1 : 1),
          balance: sen(balance[1]) * (balance[2] ? -1 : 1),
        });
      } else if (raw.length && totals.closing === undefined) {
        // Details can continue on the next page, below its repeated header.
        raw.at(-1)!.details.push(joined);
      }
    }
  }

  if (!raw.length) throw new StatementError("This Maybank statement has no transactions to import.");

  const openingBalance = totals.opening ?? raw[0].balance - raw[0].amount;
  let running = openingBalance;
  const rows: StatementRow[] = raw.map((r) => {
    const balanceOk = running + r.amount === r.balance;
    running = r.balance;
    return { date: r.date, time: null, type: r.type, amount: r.amount, balance: r.balance, balanceOk, ...describe(r.type, r.details) };
  });

  const closingBalance = totals.closing ?? running;
  const sum = (sign: 1 | -1) => rows.reduce((s, r) => (Math.sign(r.amount) === sign ? s + Math.abs(r.amount) : s), 0);
  if (rows.some((r) => !r.balanceOk)) problems.push("Some amounts don't match the change in balance.");
  if (running !== closingBalance) problems.push("The last balance doesn't match the statement's ending balance.");
  if (totals.credit !== undefined && totals.credit !== sum(1)) problems.push("Money in doesn't match the statement's total.");
  if (totals.debit !== undefined && totals.debit !== sum(-1)) problems.push("Money out doesn't match the statement's total.");

  const text = items.map((i) => i.text.trim());
  const accountNumber = text.find((t) => /^\d{6}-\d{6}$/.test(t)) ?? "";
  const statementDate = items
    .filter((i) => i.page === 1 && i.y > (items.find((h) => h.text.trim() === "TRANSACTION DESCRIPTION")?.y ?? 0))
    .map((i) => isoDate(i.text.trim()))
    .find(Boolean);

  return {
    source: "maybank",
    label: "Maybank",
    accountNumber,
    holder: findHolder(items),
    accountType: text.some((t) => /^SAVINGS ACCOUNT/i.test(t)) ? "savings" : "checking",
    rows,
    openingBalance,
    closingBalance,
    closingDate: statementDate ?? rows.at(-1)!.date,
    problems,
  };
}

/** The holder's name is the first line of the address block, below the branch name. */
function findHolder(items: TextItem[]) {
  const first = items.filter((i) => i.page === 1);
  const serial = first.find((i) => /^0{3,}\d+$/.test(i.text.trim()));
  if (!serial) return null;
  const branch = first.find((i) => Math.abs(i.y - serial.y) < 2 && i.x > serial.x);
  if (!branch) return null;
  const below = first.filter((i) => Math.abs(i.x - branch.x) < 3 && i.y < branch.y - 2).sort((a, b) => b.y - a.y);
  return below[0]?.text.trim() || null;
}
