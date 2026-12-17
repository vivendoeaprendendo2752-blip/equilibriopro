import "server-only";
import { HttpError } from "./http";

/**
 * Limite simples de tentativas, em memória.
 * Na Cloudflare cada instância tem sua própria memória, então o limite é aproximado,
 * mas já dificulta bastante tentativas automáticas de adivinhar senhas.
 */
const buckets = new Map<string, { count: number; reset: number }>();

function cleanup(now: number) {
  if (buckets.size < 5000) return;
  for (const [key, value] of buckets) {
    if (value.reset < now) buckets.delete(key);
  }
}

export function rateLimit(key: string, max: number, windowMs: number) {
  const now = Date.now();
  cleanup(now);
  const bucket = buckets.get(key);
  if (!bucket || bucket.reset < now) {
    buckets.set(key, { count: 1, reset: now + windowMs });
    return;
  }
  bucket.count++;
  if (bucket.count > max) {
    const minutes = Math.ceil((bucket.reset - now) / 60000);
    throw new HttpError(429, `Muitas tentativas. Aguarde ${minutes} minuto(s) e tente de novo.`);
  }
}
