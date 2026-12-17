import { requireUser } from "@/lib/auth";
import { check, db } from "@/lib/db";
import { newId } from "@/lib/crypto";
import { countRows, toTransaction } from "@/lib/data";
import { handler, HttpError, json, readJson } from "@/lib/http";
import { transactionSchema } from "@/lib/validation";

const MAX_TRANSACTIONS = 10000;

export const POST = handler(async (req) => {
  const user = await requireUser();
  const body = transactionSchema.parse(await readJson(req));
  if ((await countRows("transactions", user.id)) >= MAX_TRANSACTIONS) {
    throw new HttpError(400, `Limite de ${MAX_TRANSACTIONS} transações atingido.`);
  }
  const row = check(
    await db()
      .from("transactions")
      .insert({ ...body, user_id: user.id, id: newId(), updated_at: new Date().toISOString() })
      .select("*")
      .single(),
  );
  return json({ transaction: toTransaction(row) }, 201);
});
