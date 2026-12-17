import "server-only";
import { newId } from "./crypto";

/** Dados de exemplo: três meses de movimentações, 3 orçamentos e 2 metas (cabe no plano Grátis). */
export function buildSampleData(userId: string) {
  const now = new Date();
  const ymd = (monthsAgo: number, day: number) => {
    const d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - monthsAgo, 1));
    const last = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 0)).getUTCDate();
    const maxDay = monthsAgo === 0 ? Math.min(last, now.getUTCDate()) : last;
    d.setUTCDate(Math.max(1, Math.min(day, maxDay)));
    return d.toISOString().slice(0, 10);
  };

  const template: Array<[number, string, string, "in" | "out", number]> = [
    [5, "Salário", "Salário", "in", 5200],
    [1, "Aluguel", "Moradia", "out", 1450],
    [8, "Supermercado", "Alimentação", "out", 612.4],
    [12, "Conta de luz", "Contas", "out", 189.9],
    [12, "Internet", "Contas", "out", 109.9],
    [15, "Combustível", "Transporte", "out", 260],
    [18, "Streaming", "Assinaturas", "out", 55.9],
    [20, "Restaurante", "Lazer", "out", 148.5],
    [22, "Farmácia", "Saúde", "out", 86.3],
    [25, "Feira", "Alimentação", "out", 132.7],
  ];

  const transactions = [] as Array<Record<string, unknown>>;
  for (let m = 2; m >= 0; m--) {
    for (const [day, description, category, type, amount] of template) {
      const variation = type === "out" && category !== "Moradia" ? 1 + ((m * 7 + day) % 9 - 4) / 40 : 1;
      transactions.push({
        user_id: userId,
        id: newId(),
        date: ymd(m, day),
        description,
        category,
        type,
        amount: Math.round(amount * variation * 100) / 100,
      });
    }
    if (m === 1) {
      transactions.push({ user_id: userId, id: newId(), date: ymd(m, 16), description: "Projeto freelance", category: "Freelance", type: "in", amount: 900 });
    }
  }

  const budgets = [
    { user_id: userId, id: newId(), category: "Alimentação", limit: 800 },
    { user_id: userId, id: newId(), category: "Lazer", limit: 250 },
    { user_id: userId, id: newId(), category: "Transporte", limit: 300 },
  ];

  const nextYear = new Date(Date.UTC(now.getUTCFullYear() + 1, now.getUTCMonth(), 1)).toISOString().slice(0, 10);
  const goals = [
    {
      user_id: userId,
      id: newId(),
      name: "Reserva de emergência",
      target: 15000,
      saved: 4200,
      due: nextYear,
      icon: "shield",
      log: [
        { id: newId(), date: ymd(2, 6), amount: 1500, note: "Depósito inicial" },
        { id: newId(), date: ymd(1, 6), amount: 1400 },
        { id: newId(), date: ymd(0, 6), amount: 1300 },
      ],
    },
    {
      user_id: userId,
      id: newId(),
      name: "Viagem de férias",
      target: 6000,
      saved: 1350,
      due: null,
      icon: "plane",
      log: [
        { id: newId(), date: ymd(1, 10), amount: 800 },
        { id: newId(), date: ymd(0, 10), amount: 550 },
      ],
    },
  ];

  return { transactions, budgets, goals };
}
