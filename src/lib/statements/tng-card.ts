import { StatementError, type Statement, type StatementRow, type TextItem } from "./types.ts";

const DATE = /^(\d{2})\/(\d{2})\/(\d{4})$/;
const TIME = /^\d{2}:\d{2}:\d{2}$/;
const MONEY = /^-?[\d,]*\.\d{2,3}$/;
const HEADINGS =
  /^(Trans(action)?|Trans No\.|No\.|(Entry |Exit )?Date( & Time| &)?|and Time|Time|Posted|Tran|Type|Entry|Exit|(Exit )?Location|(Entry|Exit) SP|Reload|Amount|Balance|Card|\(RM\)|Sector|Vehicle|Class|Device)$/;

// The older portal prints some balances with a third decimal, e.g. 12.341.
const sen = (s: string) => Math.round(Number(s.replace(/,/g, "")) * 100);
const ringgit = (n: number) => `RM ${(Math.abs(n) / 100).toFixed(2)}`;
const centre = (i: TextItem) => i.x + i.width / 2;
const textOf = (i: TextItem) => i.text.trim();

export function isTngCard(items: TextItem[]) {
  const has = (re: RegExp) => items.some((i) => re.test(i.text));
  return (has(/Transaction summary/i) && has(/Card Serial No/i)) || (has(/Customer Transactions Statement/i) && has(/Card Transactions/i));
}

type Raw = { date: string; time: string | null; kind: "reload" | "usage" | "other"; type: string; place: string; amount: number; balance: number };

function readPage(all: TextItem[]): Raw[] {
  const balanceHead = all.find((i) => textOf(i) === "Balance");
  if (!balanceHead) return [];
  const heads = all.filter((i) => Math.abs(i.y - balanceHead.y) < 16 && HEADINGS.test(textOf(i)));
  const head = (re: RegExp) => heads.find((i) => re.test(textOf(i)));
  const number = head(/^(Trans )?No\.$/);
  const entry = head(/^Entry$/);
  const exit = head(/^Exit( Location)?$/);
  if (!number || !entry || !exit) return [];

  const top = Math.min(...heads.map((i) => i.y));
  const bottom = all.find((i) => /^(Showing \d+ to|~~ End of)/.test(textOf(i)))?.y ?? -Infinity;
  const body = all.filter((i) => i.y < top && i.y > bottom + 1);

  // Cells wrap over several lines, centred on their row's transaction number.
  const rows = new Map<TextItem, TextItem[]>(
    body.filter((i) => /^\d+$/.test(textOf(i)) && Math.abs(centre(i) - centre(number)) < 15).map((a) => [a, []]),
  );
  const anchors = [...rows.keys()].sort((a, b) => b.y - a.y);
  if (!anchors.length) return [];
  for (const i of body) {
    if (rows.has(i)) continue;
    rows.get(anchors.reduce((b, a) => (Math.abs(a.y - i.y) < Math.abs(b.y - i.y) ? a : b)))!.push(i);
  }
  const headFor = (i: TextItem) => heads.reduce((b, h) => (Math.abs(centre(h) - centre(i)) < Math.abs(centre(b) - centre(i)) ? h : b));
  const sameColumn = (i: TextItem, h: TextItem) => Math.abs(centre(headFor(i)) - centre(h)) < 6;

  return anchors.flatMap((anchor): Raw[] => {
    const cells = rows.get(anchor)!.sort((a, b) => b.y - a.y || a.x - b.x);
    const money = cells.filter((i) => MONEY.test(textOf(i))).sort((a, b) => a.x - b.x);
    // With both an entry and an exit time, the fare is charged at the exit.
    const when = cells.filter((i) => DATE.test(textOf(i))).sort((a, b) => a.x - b.x).at(-1);
    if (!when || money.length < 2) return [];
    const time = cells.filter((i) => TIME.test(textOf(i))).sort((a, b) => a.x - b.x).at(-1);
    const [, day, month, year] = DATE.exec(textOf(when))!;

    const column = (h: TextItem) => cells.filter((i) => sameColumn(i, h) && !/\d{2}\/\d{2}/.test(i.text)).map(textOf).join(" ");
    // The older portal runs the posted date and type together, e.g. "01/01/2030 ReloadTBA".
    const beforeEntry = cells.filter((i) => i.x < entry.x - 10).map(textOf).join(" ");
    const kind = /Reload|Refill|Top ?-?up/i.test(beforeEntry) ? "reload" : /Usage/i.test(beforeEntry) ? "usage" : "other";
    const places = [column(entry), column(exit)].filter((p) => p && !/^TBA( TBA)*$/.test(p));
    return [
      {
        date: `${year}-${month}-${day}`,
        time: time ? textOf(time) : null,
        kind,
        type: kind === "reload" ? "Reload" : kind === "usage" ? "Usage" : "Card transaction",
        place: [...new Set(places)].join(" to "),
        amount: Math.abs(sen(textOf(money[0]))),
        balance: sen(textOf(money[1])),
      },
    ];
  });
}

/** Touch 'n Go card statements: the current "Customer Transactions Statement" and the older portal printout. */
export function parseTngCard(items: TextItem[]): Statement {
  const pages = [...new Set(items.map((i) => i.page))].sort((a, b) => a - b);
  // Both list the newest first. That order is kept rather than sorting by time, because a
  // reload can be stamped a few seconds after the toll that it paid for.
  const raw = pages.flatMap((p) => readPage(items.filter((i) => i.page === p))).reverse();
  if (!raw.length) throw new StatementError("This Touch 'n Go statement has no transactions to import.");

  const signed = (r: Raw, previous?: number) => {
    if (r.kind === "reload") return r.amount;
    if (r.kind === "usage" || previous === undefined) return -r.amount;
    return r.balance > previous ? r.amount : -r.amount;
  };
  const problems: string[] = [];
  const openingBalance = raw[0].balance - signed(raw[0]);
  let running = openingBalance;
  const rows: StatementRow[] = raw.map((r) => {
    const amount = signed(r, running);
    const gap = r.balance - running - amount;
    // Allow one sen, because the third decimal can round either way.
    const balanceOk = Math.abs(gap) <= 1;
    if (!balanceOk) {
      problems.push(`${ringgit(gap)} ${gap > 0 ? "was added to" : "left"} the card just before ${r.date} ${r.time ?? ""}`.trim() + ", but the statement doesn't list it.");
    }
    running = r.balance;
    const description = r.kind === "reload" ? ["Touch 'n Go reload", r.place].filter(Boolean).join(" · ") : r.place || "Touch 'n Go card";
    return { date: r.date, time: r.time, type: r.type, note: "", party: r.place, amount, balance: r.balance, balanceOk, description: description.slice(0, 140) };
  });

  const text = items.map(textOf);
  const expected = text.map((t) => /^Showing \d+ to \d+ of ([\d,]+) entries/.exec(t)?.[1]).find(Boolean);
  if (expected && Number(expected.replace(/,/g, "")) !== rows.length) {
    problems.push(`The statement lists ${expected} transactions, but ${rows.length} could be read.`);
  }

  /** The value printed to the right of a label, e.g. "Serial No." then ": 1234567890". */
  const valueOf = (label: RegExp) => {
    const l = items.find((i) => i.page === pages[0] && label.test(textOf(i)));
    const v = l && items.filter((i) => i.page === l.page && Math.abs(i.y - l.y) < 2 && i.x > l.x).sort((a, b) => a.x - b.x)[0];
    return v ? textOf(v).replace(/^:\s*/, "") : "";
  };
  return {
    source: "tng-card",
    label: "Touch 'n Go",
    accountNumber: valueOf(/^(Card )?Serial No\.$/),
    holder: valueOf(/^Account Name$/) || null,
    accountType: "ewallet",
    rows,
    openingBalance,
    closingBalance: running,
    // Not simply the last row: the order is the card's, not the calendar's.
    closingDate: rows.reduce((d, r) => (r.date > d ? r.date : d), rows[0].date),
    problems,
  };
}
