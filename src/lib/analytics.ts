import type { Transaction } from "./types";

export function sumBy(list: Transaction[], type: "in" | "out") {
  return round(list.filter((t) => t.type === type).reduce((s, t) => s + t.amount, 0));
}

export function inMonth(list: Transaction[], ym: string) {
  return list.filter((t) => t.date.startsWith(ym));
}

export function monthTotals(list: Transaction[], months: string[]) {
  return months.map((m) => {
    const items = inMonth(list, m);
    const income = sumBy(items, "in");
    const expense = sumBy(items, "out");
    return { month: m, income, expense, balance: round(income - expense) };
  });
}

/** Total por categoria, do maior para o menor. */
export function byCategory(list: Transaction[], type: "in" | "out" = "out") {
  const map = new Map<string, number>();
  for (const t of list) if (t.type === type) map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  return [...map.entries()].map(([category, total]) => ({ category, total: round(total) })).sort((a, b) => b.total - a.total);
}

export function round(n: number) {
  return Math.round(n * 100) / 100;
}
