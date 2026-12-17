import { requireUser } from "@/lib/auth";
import { check, db } from "@/lib/db";
import { toBudget } from "@/lib/data";
import { handler, HttpError, json, readJson } from "@/lib/http";
import { budgetSchema, idSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handler(async (req, ctx: Ctx) => {
  const user = await requireUser();
  const id = idSchema.parse((await ctx.params).id);
  const body = budgetSchema.parse(await readJson(req));
  const res = await db().from("budgets").update(body).eq("user_id", user.id).eq("id", id).select("*");
  if (res.error?.code === "23505") throw new HttpError(409, "Já existe um orçamento para esta categoria.");
  const rows = check(res);
  if (!rows?.length) throw new HttpError(404, "Orçamento não encontrado.");
  return json({ budget: toBudget(rows[0]) });
});

export const DELETE = handler(async (_req, ctx: Ctx) => {
  const user = await requireUser();
  const id = idSchema.parse((await ctx.params).id);
  check(await db().from("budgets").delete().eq("user_id", user.id).eq("id", id));
  return json({ ok: true });
});
