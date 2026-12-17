import { requireUser } from "@/lib/auth";
import { db } from "@/lib/db";
import { newId } from "@/lib/crypto";
import { countRows, toBudget } from "@/lib/data";
import { handler, HttpError, json, readJson } from "@/lib/http";
import { PLAN_LIMITS } from "@/lib/types";
import { budgetSchema } from "@/lib/validation";

export const POST = handler(async (req) => {
  const user = await requireUser();
  const body = budgetSchema.parse(await readJson(req));
  const max = PLAN_LIMITS[user.plan === "pro" ? "pro" : "free"].budgets;
  if (max !== null && (await countRows("budgets", user.id)) >= max) {
    throw new HttpError(403, `O plano Grátis permite até ${max} orçamentos. Conheça o plano Pro para ter quantos quiser.`, {
      upgrade: true,
    });
  }
  const res = await db()
    .from("budgets")
    .insert({ ...body, user_id: user.id, id: newId() })
    .select("*")
    .single();
  if (res.error?.code === "23505") throw new HttpError(409, "Já existe um orçamento para esta categoria.");
  if (res.error) throw new Error(res.error.message);
  return json({ budget: toBudget(res.data) }, 201);
});
