import { requireUser } from "@/lib/auth";
import { check, db } from "@/lib/db";
import { newId } from "@/lib/crypto";
import { countRows, toGoal } from "@/lib/data";
import { handler, HttpError, json, readJson } from "@/lib/http";
import { PLAN_LIMITS } from "@/lib/types";
import { goalSchema } from "@/lib/validation";

export const POST = handler(async (req) => {
  const user = await requireUser();
  const body = goalSchema.parse(await readJson(req));
  const max = PLAN_LIMITS[user.plan === "pro" ? "pro" : "free"].goals;
  if (max !== null && (await countRows("goals", user.id)) >= max) {
    throw new HttpError(403, `O plano Grátis permite até ${max} metas. Conheça o plano Pro para ter quantas quiser.`, {
      upgrade: true,
    });
  }
  const row = check(
    await db()
      .from("goals")
      .insert({ ...body, due: body.due ?? null, saved: 0, log: [], user_id: user.id, id: newId() })
      .select("*")
      .single(),
  );
  return json({ goal: toGoal(row) }, 201);
});
