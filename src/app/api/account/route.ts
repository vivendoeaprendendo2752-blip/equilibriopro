import { destroySession, requireUser, toPublicUser } from "@/lib/auth";
import { check, db } from "@/lib/db";
import { verifyPassword } from "@/lib/crypto";
import { clientIp, handler, HttpError, json, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { deleteAccountSchema, nameSchema } from "@/lib/validation";
import { z } from "zod";

export const dynamic = "force-dynamic";

export const GET = handler(async () => {
  const user = await requireUser();
  return json({ user: toPublicUser(user) });
});

/** Altera o nome. */
export const PATCH = handler(async (req) => {
  const user = await requireUser();
  const { name } = nameSchema.parse(await readJson(req));
  check(await db().from("users").update({ name }).eq("id", user.id));
  return json({ ok: true });
});

/** Exclui a conta e todos os dados (LGPD). As outras tabelas são apagadas em cascata. */
export const DELETE = handler(async (req) => {
  const user = await requireUser();
  rateLimit(`delete:${clientIp(req)}`, 5, 15 * 60 * 1000);
  const body = deleteAccountSchema.extend({ password: z.string().max(200).optional() }).parse(await readJson(req));
  if (user.password_hash && !(await verifyPassword(body.password ?? "", user.password_hash))) {
    throw new HttpError(401, "Senha incorreta.");
  }
  await destroySession();
  check(await db().from("users").delete().eq("id", user.id));
  return json({ ok: true });
});
