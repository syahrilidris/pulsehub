import type { Statement, StatementRow } from "./types.ts";

/** "transfer", or the name of one of the default categories. Null when there's no good guess. */
export type Suggestion = { category: string; reason?: string } | null;

// First match wins, so specific names come before general words.
const EXPENSE_RULES: [string, RegExp][] = [
  ["Subscriptions", /NETFLIX|SPOTIFY|ANTHROPIC|OPENAI|CHATGPT|APPLE\.COM|ICLOUD|GOOGLE|YOUTUBE|DISNEY|MICROSOFT|CANVA|ADOBE|GITHUB|VERCEL/],
  ["Health", /PHARMAC|FARMASI|WATSONS|GUARDIAN|CLINIC|KLINIK|HOSPITAL|DENTAL|PERGIGIAN|HEALTH LANE|TAKAFUL|INSURAN|ASSURANC|PRUDENTIAL|GREAT EASTERN/],
  ["Dining", /GRABFOOD|FOODPANDA|SHOPEEFOOD|RESTORAN|RESTAURANT|MCDONALD|\bKFC\b|PIZZA|TACO BELL|BURGER|SUBWAY|STARBUCKS|\bZUS\b|COFFEE|KOPI|\bCAFE\b|TEALIVE|CHAGEE|\bBBQ\b|NASI|KITCHEN|BAKERY|SECRET RECIPE|KENNY ROGERS/],
  ["Transport", /SETEL|PETRONAS|PETRON\b|\bSHELL\b|CALTEX|BHPETROL|\bGRAB\b|RAPID ?KL|MYRAPID|\bKTM\b|PARKING|\bTOLL?\b|PLUS MALAYSIA/],
  ["Shopping", /MR\.? ?D\.?I\.?Y|ECO-?SHOP|SHOPEE|LAZADA|UNIQLO|IKEA|PADINI|DECATHLON|\bZARA\b/],
  ["Groceries", /SPEEDMART|LOTUS|TESCO|\bAEON\b|\bGIANT\b|MYDIN|ECONSAVE|GROCER|PASARAYA|\bPSRY\b|SUPER ?MARKET|SUPER MART|MYNEWS|7-?ELEVEN|FAMILY ?MART|\bMART\b/],
  ["Utilities", /TENAGA|\bTNB\b|AIR SELANGOR|SYABAS|INDAH WATER|UNIFI|TELEKOM|MAXIS|CELCOM|\bDIGI\b|U ?MOBILE|\bASTRO\b|COWAY/],
  ["Education", /TADIKA|TASKA|SEKOLAH|SCHOOL|UNIVERSIT|TUITION|TUISYEN/],
  ["Entertainment", /\bGSC\b|\bTGV\b|CINEMA|STEAMGAMES|PLAYSTATION|NINTENDO/],
  ["Housing", /\bRENT\b|\bSEWA\b/],
];

const WALLET = /TOUCH ?'?N ?'?GO|\bTNG\b|TNGD|TNG DIGITAL/;
const clean = (s: string) => s.toUpperCase().replace(/[^A-Z0-9 ]/g, "").replace(/\s+/g, " ").trim();

function isHolder(party: string, holder: string | null) {
  if (!holder) return false;
  const [p, h] = [clean(party), clean(holder)];
  // Maybank cuts names at about 20 characters. Shorter matches could be somebody else.
  return p.length >= 8 && (p === h || (p.length >= 18 && h.startsWith(p)));
}

function suggestRow(row: StatementRow, holder: string | null): Suggestion {
  if (row.type === "Reload") return { category: "transfer", reason: "Card reload" };
  if (isHolder(row.party, holder)) return { category: "transfer", reason: "Your own account" };
  if (WALLET.test(row.party.toUpperCase())) return { category: "transfer", reason: "Wallet reload" };
  if (row.type === "Usage") return { category: "Transport" };

  const isTransfer = /TRANSFER|TFR/.test(row.type);
  // A person's name says nothing about the category, so transfers only use the note.
  const text = (isTransfer ? row.note : row.party).toUpperCase();
  if (row.amount > 0) {
    if (/GIRO CR/.test(row.type) || /SALARY|\bGAJI\b/.test(text)) return { category: "Salary" };
    if (/HIBAH|PROFIT|INTEREST|DIVIDEN/.test(`${row.type} ${text}`)) return { category: "Interest" };
    return null;
  }
  const rule = EXPENSE_RULES.find(([, re]) => re.test(text));
  return rule ? { category: rule[0] } : null;
}

export function suggest(statement: Statement): Suggestion[] {
  const { rows, holder } = statement;
  const out = rows.map((r) => suggestRow(r, holder));

  // A card hold that was later released is neither spending nor income.
  const shop = (r: StatementRow) => clean(r.party).slice(0, 12);
  rows.forEach((refund, i) => {
    if (!/PRE-AUTH REFUND/.test(refund.type)) return;
    const hold = rows.findIndex(
      (r, j) => j < i && /PRE-AUTH DEBIT/.test(r.type) && r.amount === -refund.amount && shop(r) === shop(refund) && out[j]?.category !== "transfer",
    );
    if (hold < 0) return;
    out[i] = out[hold] = { category: "transfer", reason: "Card hold, refunded" };
  });
  return out;
}
