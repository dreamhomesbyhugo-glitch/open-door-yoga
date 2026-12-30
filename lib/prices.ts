// Every price on the site comes from content/prices.csv. Nothing is typed into
// the page. The client edits the CSV, and every row in it is always shown.

import { readFileSync } from "node:fs";
import { join } from "node:path";

export type PriceRow = { item: string; pence: number };
export type Price = PriceRow & { name: string; detail: string; popular?: boolean };

// Friendly names for the rows the client sent as "Item 1" to "Item 6".
// A row that isn't listed here still appears, under the name in the CSV.
// "popular" shades the row and adds the "Most popular" tag.
const LABELS: Record<string, { name: string; detail: string; popular?: boolean }> = {
  "Item 1": { name: "Four-class pass", detail: "Any four classes, used within two months" },
  "Item 2": { name: "Single class", detail: "Drop in to any class on the timetable" },
  "Item 3": { name: "Back-care workshop", detail: "Two hours on a Sunday, once a month" },
  "Item 4": { name: "One-to-one hour", detail: "Just you and Isla, built around your back" },
  "Item 5": { name: "Monthly unlimited", detail: "Every class, every week. Cancel any time", popular: true },
  "Item 6": { name: "Desk-mate pass", detail: "Five classes to share with a colleague" },
};

export function parsePrices(csv: string): PriceRow[] {
  const lines = csv.replace(/^\uFEFF/, "").split(/\r?\n/).filter((line) => line.trim() !== "");
  const header = (lines.shift() ?? "").toLowerCase().replace(/\s/g, "");
  if (header !== "item,price_gbp") {
    throw new Error('prices.csv: the first line must be "item,price_gbp"');
  }
  return lines.map((line, i) => {
    const comma = line.lastIndexOf(",");
    const item = line.slice(0, comma).trim().replace(/^"|"$/g, "");
    const raw = line.slice(comma + 1).trim().replace(/^£/, "");
    if (comma < 1 || !item || !/^\d+(\.\d{1,2})?$/.test(raw)) {
      throw new Error(`prices.csv: line ${i + 2} is not "item,price": ${line}`);
    }
    return { item, pence: Math.round(Number(raw) * 100) };
  });
}

export function withLabels(rows: PriceRow[]): Price[] {
  return rows.map((row) => ({ ...row, ...(LABELS[row.item] ?? { name: row.item, detail: "" }) }));
}

export const formatPrice = (pence: number) => `£${(pence / 100).toFixed(2)}`;

export function getPrices(): Price[] {
  return withLabels(parsePrices(readFileSync(join(process.cwd(), "content", "prices.csv"), "utf8")));
}
