import assert from "node:assert/strict";
import { test } from "node:test";
import { importKeys, parseStatement } from "./parse.ts";
import { suggest } from "./suggest.ts";
import type { TextItem } from "./types.ts";

// Every name, number and amount here is made up. Never add a real statement to this repo.

type Cell = [x: number, text: string, width?: number];
const at = (page: number, y: number, cells: Cell[]): TextItem[] =>
  cells.map(([x, text, width]) => ({ page, x, y, width: width ?? text.length * 4.4, text }));

/* ---------- Maybank ---------- */

type Entry = { date: string; type: string; details?: string[]; amount: string; balance: string };

function maybankPage(page: number, body: (Entry | { more: string[] } | { total: [string, string] })[]): TextItem[] {
  const items = [
    ...at(page, 752, [[214, "Maybank Islamic Berhad"]]),
    ...at(page, 739, [[25, `00000${page}`], [76, "IBS SAMPLE BRANCH"]]),
    ...at(page, 714, [[448, "31/01/30"]]),
    ...at(page, 711, [[76, "SAMPLE PERSON BIN EXAMPLE"]]),
    ...at(page, 702, [[76, "1 SAMPLE STREET"]]),
    ...at(page, 680, [[430, "111111-222222"]]),
    ...at(page, 660, [[400, "SAVINGS ACCOUNT-I"]]),
    ...at(page, 600, [[36, "ENTRY DATE"], [160, "TRANSACTION DESCRIPTION"], [325, "TRANSACTION AMOUNT"], [415, "STATEMENT BALANCE"]]),
  ];
  let y = 588;
  const line = (cells: Cell[]) => {
    items.push(...at(page, y, cells));
    y -= 12;
  };
  for (const b of body) {
    if ("total" in b) line([[87, b.total[0]], [450, b.total[1]]]);
    else if ("more" in b) b.more.forEach((d) => line([[95, d]]));
    else {
      line([[43, b.date], [87, b.type], [365, b.amount], [450, b.balance]]);
      b.details?.forEach((d) => line([[95, d]]));
    }
  }
  items.push(...at(page, 60, [[20, "Perhation / Note"]]), ...at(page, 50, [[20, "(1) 01/01/30 footnote text"]]));
  return items;
}

const maybank = () => [
  ...maybankPage(1, [
    { total: ["BEGINNING BALANCE", "1,000.00"] },
    { date: "02/01/30", type: "SALE DEBIT", details: ["99 SPEEDMART-0000 *", "SOMEWHERE, MY", "SALE DEBIT"], amount: "100.00-", balance: "900.00" },
    { date: "03/01/30", type: "TRANSFER FROM A/C", details: ["SAMPLE PERSON BIN EX*", "savings"], amount: "200.00-", balance: "700.00" },
    { date: "03/01/30", type: "FUND TRANSFER TO A/", details: ["ANOTHER PERSON *", "lunch"], amount: "5.00+", balance: "705.00" },
    { date: "04/01/30", type: "PRE-AUTH DEBIT", details: ["OPENAI *CHATGPT S*", "+10000000, US"], amount: "90.00-", balance: "615.00" },
    { date: "05/01/30", type: "FPX PAYMENT FR A/", details: ["0a1b2c3d4e5f6a7b8c9*"], amount: "40.00-", balance: "575.00" },
  ]),
  ...maybankPage(2, [
    { more: ["SETEL VENTURES SDN B", "3001050000000001"] },
    { date: "06/01/30", type: "PRE-AUTH REFUND", details: ["OPENAI *CHATGPT SU"], amount: "90.00+", balance: "665.00" },
    { date: "07/01/30", type: "CASH WITHDRAWAL", amount: "65.00-", balance: "600.00" },
    { date: "31/01/30", type: "SVG GIRO CR", details: ["SAMPLE EMPLOYER SDN"], amount: "3,000.00+", balance: "3,600.00" },
    { total: ["ENDING BALANCE :", "3,600.00"] },
    { total: ["TOTAL CREDIT :", "3,095.00"] },
    { total: ["TOTAL DEBIT :", "495.00"] },
  ]),
];

test("Maybank: reads every row and reconciles with the statement's totals", () => {
  const s = parseStatement(maybank());
  assert.deepEqual(s.problems, []);
  assert.equal(s.rows.length, 8);
  assert.equal(s.accountNumber, "111111-222222");
  assert.equal(s.holder, "SAMPLE PERSON BIN EXAMPLE");
  assert.equal(s.accountType, "savings");
  assert.equal(s.closingDate, "2030-01-31");
  assert.deepEqual([s.openingBalance, s.closingBalance], [100000, 360000]);
});

test("Maybank: takes direction from the sign, not the wording", () => {
  const [, out, into] = parseStatement(maybank()).rows;
  assert.deepEqual([out.type, out.amount], ["TRANSFER FROM A/C", -20000]);
  assert.deepEqual([into.type, into.amount], ["FUND TRANSFER TO A/", 500]);
});

test("Maybank: cleans up descriptions, including one split across pages", () => {
  const d = parseStatement(maybank()).rows.map((r) => r.description);
  assert.equal(d[0], "99 SPEEDMART-0000");
  assert.equal(d[2], "ANOTHER PERSON · lunch");
  assert.equal(d[4], "SETEL VENTURES SDN B");
  assert.equal(d[6], "Cash withdrawal");
});

test("Maybank: reports a missing row instead of hiding it", () => {
  const items = maybank().filter((i) => !(i.page === 2 && i.y === 588 - 24)); // drops the refund's first line
  const s = parseStatement(items);
  assert.equal(s.rows.length, 7);
  assert.ok(s.problems.length > 0);
  assert.equal(s.rows.filter((r) => !r.balanceOk).length, 1);
});

test("suggestions: own transfers and refunded holds are not spending", () => {
  const s = parseStatement(maybank());
  assert.deepEqual(
    suggest(s).map((g) => g?.category ?? null),
    ["Groceries", "transfer", null, "transfer", "Transport", "transfer", null, "Salary"],
  );
});

/* ---------- Touch 'n Go ---------- */

type Trip = { no: string; date: string; time: string; type: string[]; entry: string[]; exit: string[]; amount: string; balance: string };

function currentTng(trips: Trip[]): TextItem[] {
  const items = [
    ...at(1, 800, [[187, "Customer Transactions Statement"]]),
    ...at(1, 780, [[20, "Account Name"], [160, ": SAMPLE PERSON"]]),
    ...at(1, 717, [[20, "Serial No."], [160, ": 1234567890"]]),
    ...at(1, 630, [[20, "Offline Card Transactions"]]),
    ...at(1, 607, [[478, "Trans", 18], [511, "Card", 17]]),
    ...at(1, 602, [[78, "Entry Date", 35], [182, "Posted", 22], [212, "Tran", 15], [249, "Entry", 17], [433, "Reload", 23]]),
    ...at(1, 597, [[28, "Trans No.", 33], [122, "Exit Date & Time ", 60], [291, "Entry SP", 28], [334, "Exit Location", 42], [389, "Exit SP", 23], [474, "Amount", 26], [507, "Balance", 27], [545, "Sector", 21]]),
    ...at(1, 593, [[79, "and Time", 31], [185, "Date", 16], [212, "Type", 16], [244, "Location", 28], [431, "Location", 28]]),
    ...at(1, 588, [[480, "(RM)", 16], [512, "(RM)", 16]]),
  ];
  let y = 565;
  const stack = (x: number, width: number, lines: string[]) =>
    lines.forEach((t, n) => items.push(...at(1, y + ((lines.length - 1) / 2 - n) * 9.6, [[x, t, width]])));
  for (const t of trips) {
    items.push(...at(1, y, [[33, t.no, 23], [487, t.amount, 16], [512, t.balance, 21], [547, "TOLL", 16]]));
    stack(127, 46, [t.date, t.time]);
    stack(181, 23, [t.date.slice(0, 5), t.date.slice(5)]);
    stack(207, 26, t.type);
    stack(243, 29, t.entry);
    stack(285, 40, ["17_SAMPLE", "HIGHWAY"]);
    stack(339, 32, t.exit);
    stack(381, 38, ["17_SAMPLE", "HIGHWAY"]);
    y -= 47;
  }
  items.push(...at(1, y, [[240, "~~ End of the statement ~~"]]), ...at(1, 22, [[576, "1"]]));
  return items;
}

const fare = ["Fare", "Usage -", "Toll/Bus"];
const trips: Trip[] = [
  { no: "104", date: "03/01/2030", time: "18:00:00", type: fare, entry: ["NORTH -", "GATE", "A"], exit: ["SOUTH"], amount: "1.50", balance: "17.00" },
  { no: "103", date: "02/01/2030", time: "18:00:08", type: ["Manual", "Refill"], entry: ["SOUTH"], exit: ["SOUTH"], amount: "10.00", balance: "18.50" },
  // Stamped before the refill that paid for it
  { no: "102", date: "02/01/2030", time: "07:30:00", type: fare, entry: ["SOUTH"], exit: ["NORTH -", "GATE", "A"], amount: "1.50", balance: "8.50" },
];

test("Touch 'n Go: reads wrapped cells and treats refills as money in", () => {
  const s = parseStatement(currentTng(trips));
  assert.deepEqual(s.problems, []);
  assert.deepEqual(s.rows.map((r) => r.amount), [-150, 1000, -150]);
  assert.deepEqual(s.rows.map((r) => r.date), ["2030-01-02", "2030-01-02", "2030-01-03"]);
  assert.equal(s.rows[2].description, "NORTH - GATE A to SOUTH");
  assert.equal(s.rows[1].description, "Touch 'n Go reload · SOUTH");
  assert.deepEqual([s.accountNumber, s.holder], ["1234567890", "SAMPLE PERSON"]);
  assert.deepEqual([s.openingBalance, s.closingBalance], [1000, 1700]);
  assert.deepEqual(suggest(s).map((g) => g?.category), ["Transport", "transfer", "Transport"]);
});

test("Touch 'n Go: says when the statement leaves out a reload", () => {
  const s = parseStatement(currentTng([trips[0], trips[2]]));
  assert.equal(s.problems.length, 1);
  assert.match(s.problems[0], /RM 10\.00 was added to the card just before 2030-01-03/);
});

test("Touch 'n Go: reads the older portal printout", () => {
  const row = (y: number, no: string, date: string, time: string, type: string, places: string[], amount: string, balance: string) => [
    ...at(1, y, [[20.7, no, 24.6], [97.2, `${date} ${type}`, 75], [466, amount, 17.5], [495.7, balance, 27.3]]),
    ...at(1, y + 4, [[45.3, date, 46.3], [172, places[0], 26], [278, places[0], 26]]),
    ...at(1, y - 4, [[45.3, time, 36.4], [172, places[1], 20], [278, places[1], 20]]),
  ];
  const s = parseStatement([
    ...at(1, 415, [[26, "Transaction summary 01-Jan-2030 through 02-Jan-2030"]]),
    ...at(1, 388, [[20, "Card Serial No.", 65], [86, "1234567890", 49]]),
    ...at(1, 174, [[45.7, "Transaction", 51], [432.6, "Transaction", 51]]),
    ...at(1, 171, [[20.8, "Trans", 24.3], [106.6, "Posted", 29.6], [146.7, "Trans", 24.3], [183.5, "Entry", 23.1], [293, "Exit", 16.6], [394.2, "Reload", 29.6], [483.9, "Balance", 34], [518.1, "Vehicle", 31.5], [555.6, "Device", 28.8]]),
    ...at(1, 166.6, [[56.5, "Date &", 29.5], [229.5, "Entry SP", 36.9], [339.8, "Exit SP", 30.4], [441.1, "Amount", 34]]),
    ...at(1, 163, [[25.7, "No.", 14.6], [111.3, "Date", 20.2], [148.5, "Type", 20.8], [176.6, "Location", 36.9], [282.9, "Location", 36.9], [390.6, "Location", 36.9], [562.7, "No.", 14.6]]),
    ...at(1, 158.9, [[60.6, "Time", 21.2], [447.2, "(RM)", 21.7]]),
    // The first row's upper line sits right under the heading
    ...row(154.5, "501", "02/01/2030", "08:00:00", "Usage ", ["SAMPLE", "PLAZA"], "2.50", "27.841"),
    ...row(130, "502", "01/01/2030", "07:00:00", "ReloadTBA", ["TBA", "TBA"], "20.00", "30.340"),
    ...at(1, 100, [[20, "Showing 1 to 2 of 2 entries"]]),
  ]);
  assert.deepEqual(s.problems, []);
  assert.deepEqual(s.rows.map((r) => [r.amount, r.description]), [[2000, "Touch 'n Go reload"], [-250, "SAMPLE PLAZA"]]);
});

/* ---------- shared ---------- */

test("import keys are stable, and identical rows get different keys", async () => {
  const twice = () =>
    maybankPage(1, [
      { total: ["BEGINNING BALANCE", "10.00"] },
      { date: "02/01/30", type: "TRANSFER FROM A/C", details: ["A PERSON *"], amount: "5.00-", balance: "5.00" },
      { date: "02/01/30", type: "FUND TRANSFER TO A/", details: ["A PERSON *"], amount: "5.00+", balance: "10.00" },
      { date: "02/01/30", type: "TRANSFER FROM A/C", details: ["A PERSON *"], amount: "5.00-", balance: "5.00" },
      { total: ["ENDING BALANCE :", "5.00"] },
    ]);
  const first = await importKeys(parseStatement(twice()));
  assert.equal(new Set(first).size, 3);
  assert.deepEqual(await importKeys(parseStatement(twice())), first);
});

test("explains files it can't use", () => {
  assert.throws(() => parseStatement([]), /scan or photo/);
  assert.throws(() => parseStatement(at(1, 10, [[0, "TNG eWallet Transactions"]])), /eWallet statements aren't supported/);
  assert.throws(() => parseStatement(at(1, 10, [[0, "Some other bank"]])), /doesn't look like/);
});
