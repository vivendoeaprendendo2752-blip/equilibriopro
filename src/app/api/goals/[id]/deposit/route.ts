import { requireUser } from "@/lib/auth";
import { check, db } from "@/lib/db";
import { newId } from "@/lib/crypto";
import { toGoal } from "@/lib/data";
import { handler, HttpError, json, readJson } from "@/lib/http";
import { depositSchema, idSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

/** Registra um depósito (valor positivo) ou retirada (valor negativo) na meta. */
export const POST = handler(async (req, ctx: Ctx) => {
  const user = await requireUser();
  const id = idSchema.parse((await ctx.params).id);
  const body = depositSchema.parse(await readJson(req));

  const current = check(await db().from("goals").select("*").eq("user_id", user.id).eq("id", id).maybeSingle());
  if (!current) throw new HttpError(404, "Meta não encontrada.");
  const goal = toGoal(current);

  const saved = Math.round((goal.saved + body.amount) * 100) / 100;
  if (saved < 0) throw new HttpError(400, "A retirada é maior que o valor guardado.");
  const entry = {
    id: newId(),
    date: body.date ?? new Date().toISOString().slice(0, 10),
    amount: body.amount,
    ...(body.note ? { note: body.note } : {}),
  };
  const log = [...goal.log, entry].slice(-500);

  const rows = check(
    await db().from("goals").update({ saved, log }).eq("user_id", user.id).eq("id", id).select("*"),
  );
  if (!rows?.length) throw new HttpError(404, "Meta não encontrada.");
  return json({ goal: toGoal(rows[0]) });
});
