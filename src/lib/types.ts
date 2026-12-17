// Tipos compartilhados entre servidor e navegador.

export type Plan = "free" | "pro";

export interface PublicUser {
  id: string;
  email: string;
  name: string;
  plan: Plan;
  hasPassword: boolean;
  hasGoogle: boolean;
  createdAt: string;
}

export interface Transaction {
  id: string;
  date: string; // AAAA-MM-DD
  description: string;
  category: string;
  type: "in" | "out";
  amount: number;
  updatedAt?: string;
}

export interface Budget {
  id: string;
  category: string;
  limit: number;
}

export interface GoalLogEntry {
  id: string;
  date: string;
  amount: number;
  note?: string;
}

export interface Goal {
  id: string;
  name: string;
  target: number;
  saved: number;
  due: string | null;
  icon: string;
  log: GoalLogEntry[];
}

export interface AppData {
  user: PublicUser;
  transactions: Transaction[];
  budgets: Budget[];
  goals: Goal[];
  limits: { budgets: number | null; goals: number | null };
}

export const PLAN_LIMITS: Record<Plan, { budgets: number | null; goals: number | null }> = {
  free: { budgets: 3, goals: 2 },
  pro: { budgets: null, goals: null },
};

export const CATEGORIES_OUT = [
  "Moradia",
  "Alimentação",
  "Transporte",
  "Saúde",
  "Educação",
  "Lazer",
  "Compras",
  "Contas",
  "Assinaturas",
  "Impostos",
  "Outros",
];

export const CATEGORIES_IN = ["Salário", "Freelance", "Investimentos", "Vendas", "Presente", "Outros"];

export const GOAL_ICONS = ["target", "home", "car", "plane", "graduation", "shield", "heart", "gift"] as const;
