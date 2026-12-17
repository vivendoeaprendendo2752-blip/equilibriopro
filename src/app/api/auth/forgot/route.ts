import { check, db } from "@/lib/db";
import { findUserByEmail } from "@/lib/auth";
import { randomToken, sha256 } from "@/lib/crypto";
import { escapeHtml, sendEmail } from "@/lib/email";
import { appUrl } from "@/lib/env";
import { clientIp, handler, json, readJson } from "@/lib/http";
import { rateLimit } from "@/lib/rate-limit";
import { forgotSchema } from "@/lib/validation";

const GENERIC = "Se existir uma conta com este e-mail, enviamos um link para criar uma nova senha. Ele vale por 1 hora.";

export const POST = handler(async (req) => {
  rateLimit(`forgot:${clientIp(req)}`, 5, 15 * 60 * 1000);
  const { email } = forgotSchema.parse(await readJson(req));
  rateLimit(`forgot-email:${email}`, 3, 15 * 60 * 1000);

  const user = await findUserByEmail(email);
  if (user) {
    const token = randomToken(32);
    // Invalida links anteriores ainda não usados.
    await db().from("password_resets").update({ used: true }).eq("user_id", user.id).eq("used", false);
    check(
      await db()
        .from("password_resets")
        .insert({ id: sha256(token), user_id: user.id, expires_at: new Date(Date.now() + 60 * 60 * 1000).toISOString() }),
    );
    const link = `${appUrl(req)}/redefinir-senha?token=${encodeURIComponent(token)}`;
    const greeting = user.name ? `Olá, ${user.name}!` : "Olá!";
    await sendEmail(
      user.email,
      "Crie uma nova senha no equilíbriopro",
      `${greeting}\n\nRecebemos um pedido para criar uma nova senha. Abra o link abaixo (vale por 1 hora):\n${link}\n\nSe não foi você, ignore este e-mail.`,
      `<p>${escapeHtml(greeting)}</p><p>Recebemos um pedido para criar uma nova senha no equilíbriopro.</p><p><a href="${escapeHtml(link)}">Criar nova senha</a> (vale por 1 hora)</p><p>Se não foi você, ignore este e-mail.</p>`,
    );
  }
  return json({ ok: true, message: GENERIC });
});
