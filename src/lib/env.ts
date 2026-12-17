import "server-only";

/** Lê as variáveis de ambiente (Cloudflare ou .env.local). Nunca exponha valores ao navegador. */
export function env() {
  const trim = (v: string | undefined) => (v ?? "").trim();
  return {
    supabaseUrl: trim(process.env.SUPABASE_URL).replace(/\/+$/, ""),
    supabaseKey: trim(process.env.SUPABASE_SECRET_KEY),
    appUrl: trim(process.env.APP_URL).replace(/\/+$/, ""),
    resendKey: trim(process.env.RESEND_API_KEY),
    emailFrom: trim(process.env.EMAIL_FROM),
    googleClientId: trim(process.env.GOOGLE_CLIENT_ID),
    googleClientSecret: trim(process.env.GOOGLE_CLIENT_SECRET),
  };
}

export function googleEnabled() {
  const e = env();
  return Boolean(e.googleClientId && e.googleClientSecret);
}

export function emailEnabled() {
  const e = env();
  return Boolean(e.resendKey && e.emailFrom);
}

/** Endereço público do site. Usa APP_URL; se faltar, usa o endereço da própria requisição. */
export function appUrl(req?: Request) {
  const e = env();
  if (e.appUrl && /^https?:\/\//.test(e.appUrl)) return e.appUrl;
  if (req) return new URL(req.url).origin;
  return "http://localhost:3000";
}
