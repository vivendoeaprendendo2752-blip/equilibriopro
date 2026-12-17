import { requireUser } from "@/lib/auth";
import { check, db } from "@/lib/db";
import { countRows } from "@/lib/data";
import { handler, HttpError, json } from "@/lib/http";
import { buildSampleData } from "@/lib/sample-data";

export const POST = handler(async () => {
  const user = await requireUser();
  const [tx, budgets, goals] = await Promise.all([
    countRows("transactions", user.id),
    countRows("budgets", user.id),
    countRows("goals", user.id),
  ]);
  if (tx + budgets + goals > 0) {
    throw new HttpError(409, "Os dados de exemplo só podem ser carregados em uma conta vazia.");
  }
  const sample = buildSampleData(user.id);
  const client = db();
  check(await client.from("transactions").insert(sample.transactions));
  check(await client.from("budgets").insert(sample.budgets));
  check(await client.from("goals").insert(sample.goals));
  return json({ ok: true });
});
