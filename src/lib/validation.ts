import { z } from "zod";
import { GOAL_ICONS } from "./types";

const email = z
  .string({ error: "Informe o e-mail." })
  .trim()
  .toLowerCase()
  .max(254, "E-mail muito longo.")
  .pipe(z.email({ error: "E-mail inválido." }));

const password = z
  .string({ error: "Informe a senha." })
  .min(8, "A senha precisa ter pelo menos 8 caracteres.")
  .max(200, "Senha muito longa.");

const name = z.string().trim().min(1, "Informe seu nome.").max(80, "Nome muito longo.");

const isoDate = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/, "Data inválida.")
  .refine((s) => !Number.isNaN(Date.parse(s + "T00:00:00Z")), "Data inválida.");

const money = z.coerce
  .number({ error: "Valor inválido." })
  .finite("Valor inválido.")
  .refine((n) => Math.abs(n) < 1e12, "Valor muito alto.")
  .transform((n) => Math.round(n * 100) / 100);

const positiveMoney = money.refine((n) => n > 0, "O valor precisa ser maior que zero.");

export const signupSchema = z.object({
  name,
  email,
  password,
  acceptTerms: z.literal(true, { error: "É preciso aceitar os Termos de Uso e a Política de Privacidade." }),
});

export const loginSchema = z.object({ email, password: z.string().min(1, "Informe a senha.").max(200) });

export const forgotSchema = z.object({ email });

export const resetSchema = z.object({
  token: z.string().min(10, "Link inválido.").max(200),
  password,
});

export const transactionSchema = z.object({
  date: isoDate,
  description: z.string().trim().min(1, "Informe a descrição.").max(120, "Descrição muito longa."),
  category: z.string().trim().min(1, "Escolha a categoria.").max(40, "Categoria muito longa."),
  type: z.enum(["in", "out"], { error: "Tipo inválido." }),
  amount: positiveMoney,
});

export const budgetSchema = z.object({
  category: z.string().trim().min(1, "Escolha a categoria.").max(40, "Categoria muito longa."),
  limit: positiveMoney,
});

export const goalSchema = z.object({
  name: z.string().trim().min(1, "Dê um nome para a meta.").max(60, "Nome muito longo."),
  target: positiveMoney,
  due: isoDate.nullable().optional(),
  icon: z.enum(GOAL_ICONS).default("target"),
});

export const depositSchema = z.object({
  amount: money.refine((n) => n !== 0, "Informe um valor diferente de zero."),
  date: isoDate.optional(),
  note: z.string().trim().max(80, "Observação muito longa.").optional(),
});

export const nameSchema = z.object({ name });

export const passwordChangeSchema = z.object({
  currentPassword: z.string().max(200).optional(),
  newPassword: password,
});

export const deleteAccountSchema = z.object({
  confirm: z.literal("EXCLUIR", { error: 'Digite EXCLUIR para confirmar.' }),
});

export const idSchema = z.string().min(1).max(64).regex(/^[A-Za-z0-9_-]+$/, "Identificador inválido.");
