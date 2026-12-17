import { requireUser } from "@/lib/auth";
import { check, db } from "@/lib/db";
import { toGoal } from "@/lib/data";
import { handler, HttpError, json, readJson } from "@/lib/http";
import { goalSchema, idSchema } from "@/lib/validation";

type Ctx = { params: Promise<{ id: string }> };

export const PUT = handler(async (req, ctx: Ctx) => {
  const user = await requireUser();
  const id = idSchema.parse((await ctx.params).id);
  const body = goalSchema.parse(await readJson(req));
  const rows = check(
    await db()
      .from("goals")
      .update({ ...body, due: body.due ?? null })
      .eq("user_id", user.id)
      .eq("id", id)
      .select("*"),
  );
  if (!rows?.length) throw new HttpError(404, "Meta não encontrada.");
  return json({ goal: toGoal(rows[0]) });
});

export const DELETE = handler(async (_req, ctx: Ctx) => {
  const user = await requireUser();
  const id = idSchema.parse((await ctx.params).id);
  check(await db().from("goals").delete().eq("user_id", user.id).eq("id", id));
  return json({ ok: true });
});
