import { check, db } from "@/lib/db";
import { createSession, findUserByEmail } from "@/lib/auth";
import { hashPassword } from "@/lib/crypto";
import { clientIp, handler, HttpError, json, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { signupSchema } from "@/lib/validation";

export const POST = handler(async (req) => {
  rateLimit(`signup:${clientIp(req)}`, 5, 15 * 60 * 1000);
  const body = signupSchema.parse(await readJson(req));
  if (await findUserByEmail(body.email)) {
    throw new HttpError(409, "Já existe uma conta com este e-mail. Tente entrar ou recuperar a senha.");
  }
  const passwordHash = await hashPassword(body.password);
  const res = await db()
    .from("users")
    .insert({ email: body.email, name: body.name, password_hash: passwordHash, accepted_terms_at: new Date().toISOString() })
    .select("id")
    .single();
  if (res.error?.code === "23505") throw new HttpError(409, "Já existe uma conta com este e-mail.");
  const user = check(res);
  if (!user) throw new Error("Falha ao criar a conta.");
  await createSession(user.id);
  return json({ ok: true });
});
