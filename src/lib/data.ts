import "server-only";
import { check, db } from "./db";
import { toPublicUser, type UserRow } from "./auth";
import { PLAN_LIMITS, type AppData, type Budget, type Goal, type GoalLogEntry, type Transaction } from "./types";

/* Conversões entre as linhas do banco e os objetos usados no site. */

export function toTransaction(r: Record<string, unknown>): Transaction {
  return {
    id: String(r.id),
    date: String(r.date),
    description: String(r.description),
    category: String(r.category),
    type: r.type === "in" ? "in" : "out",
    amount: Number(r.amount),
    updatedAt: r.updated_at ? String(r.updated_at) : undefined,
  };
}

export function toBudget(r: Record<string, unknown>): Budget {
  return { id: String(r.id), category: String(r.category), limit: Number(r.limit) };
}

export function toGoal(r: Record<string, unknown>): Goal {
  const log = Array.isArray(r.log) ? (r.log as GoalLogEntry[]) : [];
  return {
    id: String(r.id),
    name: String(r.name),
    target: Number(r.target),
    saved: Number(r.saved),
    due: r.due ? String(r.due) : null,
    icon: String(r.icon || "target"),
    log: log.map((e) => ({ id: String(e.id), date: String(e.date), amount: Number(e.amount), note: e.note ? String(e.note) : undefined })),
  };
}

/** Carrega todos os dados do usuário (sempre filtrando pelo user_id da sessão). */
export async function loadAppData(user: UserRow): Promise<AppData> {
  const client = db();
  const [tx, budgets, goals] = await Promise.all([
    client.from("transactions").select("*").eq("user_id", user.id).order("date", { ascending: false }).limit(10000),
    client.from("budgets").select("*").eq("user_id", user.id).order("category"),
    client.from("goals").select("*").eq("user_id", user.id).order("name"),
  ]);
  const publicUser = toPublicUser(user);
  return {
    user: publicUser,
    transactions: (check(tx) ?? []).map(toTransaction),
    budgets: (check(budgets) ?? []).map(toBudget),
    goals: (check(goals) ?? []).map(toGoal),
    limits: PLAN_LIMITS[publicUser.plan],
  };
}

export async function countRows(table: "budgets" | "goals" | "transactions", userId: string) {
  const res = await db().from(table).select("id", { count: "exact", head: true }).eq("user_id", userId);
  if (res.error) throw new Error(res.error.message);
  return res.count ?? 0;
}
