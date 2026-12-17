import { createSession, findUserByEmail } from "@/lib/auth";
import { verifyPassword } from "@/lib/crypto";
import { clientIp, handler, HttpError, json, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { loginSchema } from "@/lib/validation";

export const POST = handler(async (req) => {
  const ip = clientIp(req);
  rateLimit(`login:${ip}`, 10, 15 * 60 * 1000);
  const body = loginSchema.parse(await readJson(req));
  rateLimit(`login-email:${body.email}`, 8, 15 * 60 * 1000);
  const user = await findUserByEmail(body.email);
  const ok = user ? await verifyPassword(body.password, user.password_hash) : false;
  if (!user || !ok) {
    if (user && !user.password_hash && user.google_sub) {
      throw new HttpError(401, "Esta conta foi criada com o Google. Use o botão \"Entrar com Google\".");
    }
    throw new HttpError(401, "E-mail ou senha incorretos.");
  }
  await createSession(user.id);
  return json({ ok: true });
});
