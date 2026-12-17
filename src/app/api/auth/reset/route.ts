import { check, db } from "@/lib/db";
import { createSession } from "@/lib/auth";
import { hashPassword, sha256 } from "@/lib/crypto";
import { clientIp, handler, HttpError, json, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { resetSchema } from "@/lib/validation";

export const POST = handler(async (req) => {
  rateLimit(`reset:${clientIp(req)}`, 10, 15 * 60 * 1000);
  const { token, password } = resetSchema.parse(await readJson(req));
  const id = sha256(token);

  // Marca como usado de forma atômica: só funciona se ainda não foi usado.
  const claimed = check(
    await db()
      .from("password_resets")
      .update({ used: true })
      .eq("id", id)
      .eq("used", false)
      .gt("expires_at", new Date().toISOString())
      .select("user_id"),
  );
  const row = claimed?.[0];
  if (!row) throw new HttpError(400, "Este link é inválido, já foi usado ou expirou. Peça um novo.");

  const passwordHash = await hashPassword(password);
  check(await db().from("users").update({ password_hash: passwordHash }).eq("id", row.user_id));
  // Encerra todas as sessões antigas por segurança.
  await db().from("sessions").delete().eq("user_id", row.user_id);
  await createSession(row.user_id);
  return json({ ok: true });
});
