import { requireUser } from "@/lib/auth";
import { check, db } from "@/lib/db";
import { toTransaction } from "@/lib/data";
import { handler, HttpError, json, readJson } from "@/lib/http";
import { idSchema, transactionSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handler(async (req, ctx: Ctx) => {
  const user = await requireUser();
  const id = idSchema.parse((await ctx.params).id);
  const body = transactionSchema.parse(await readJson(req));
  const rows = check(
    await db()
      .from("transactions")
      .update({ ...body, updated_at: new Date().toISOString() })
      .eq("user_id", user.id)
      .eq("id", id)
      .select("*"),
  );
  if (!rows?.length) throw new HttpError(404, "Transação não encontrada.");
  return json({ transaction: toTransaction(rows[0]) });
});

export const DELETE = handler(async (_req, ctx: Ctx) => {
  const user = await requireUser();
  const id = idSchema.parse((await ctx.params).id);
  check(await db().from("transactions").delete().eq("user_id", user.id).eq("id", id));
  return json({ ok: true });
});
