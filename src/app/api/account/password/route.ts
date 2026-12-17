import { createSession, requireUser } from "@/lib/auth";
import { check, db } from "@/lib/db";
import { hashPassword, verifyPassword } from "@/lib/crypto";
import { clientIp, handler, HttpError, json, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { passwordChangeSchema } from "@/lib/validation";

export const POST = handler(async (req) => {
  const user = await requireUser();
  rateLimit(`password:${clientIp(req)}`, 10, 15 * 60 * 1000);
  const body = passwordChangeSchema.parse(await readJson(req));
  if (user.password_hash && !(await verifyPassword(body.currentPassword ?? "", user.password_hash))) {
    throw new HttpError(401, "A senha atual está incorreta.");
  }
  check(await db().from("users").update({ password_hash: await hashPassword(body.newPassword) }).eq("id", user.id));
  // Encerra as outras sessões e abre uma nova neste aparelho.
  await db().from("sessions").delete().eq("user_id", user.id);
  await createSession(user.id);
  return json({ ok: true });
});
