import "server-only";
import { env } from "./env";

/** Envia e-mail pela Resend. Sem RESEND_API_KEY/EMAIL_FROM, apenas escreve no log do servidor. */
export async function sendEmail(to: string, subject: string, text: string, html: string) {
  const { resendKey, emailFrom } = env();
  if (!resendKey || !emailFrom) {
    console.log(`[e-mail não configurado] Para: ${to}\nAssunto: ${subject}\n${text}`);
    return;
  }
  const res = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: { Authorization: `Bearer ${resendKey}`, "Content-Type": "application/json" },
    body: JSON.stringify({ from: emailFrom, to: [to], subject, text, html }),
  });
  if (!res.ok) {
    console.error("[e-mail] falha ao enviar:", res.status, await res.text().catch(() => ""));
  }
}

export function escapeHtml(s: string) {
  return s.replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
}
