import "server-only";
import { appUrl, env } from "./env";

export function googleRedirectUri(req: Request) {
  return `${appUrl(req)}/api/auth/google/callback`;
}

export function googleAuthUrl(req: Request, state: string) {
  const params = new URLSearchParams({
    client_id: env().googleClientId,
    redirect_uri: googleRedirectUri(req),
    response_type: "code",
    scope: "openid email profile",
    state,
    prompt: "select_account",
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${params}`;
}

export interface GoogleProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
}

/** Troca o código pelo token e busca o perfil direto no Google (conexão segura com o próprio Google). */
export async function googleProfileFromCode(req: Request, code: string): Promise<GoogleProfile> {
  const { googleClientId, googleClientSecret } = env();
  const tokenRes = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: googleClientId,
      client_secret: googleClientSecret,
      redirect_uri: googleRedirectUri(req),
      grant_type: "authorization_code",
    }),
  });
  if (!tokenRes.ok) throw new Error(`Google recusou o código (${tokenRes.status}).`);
  const token = (await tokenRes.json()) as { access_token?: string };
  if (!token.access_token) throw new Error("Google não devolveu o token.");

  const infoRes = await fetch("https://openidconnect.googleapis.com/v1/userinfo", {
    headers: { Authorization: `Bearer ${token.access_token}` },
  });
  if (!infoRes.ok) throw new Error(`Não foi possível ler o perfil do Google (${infoRes.status}).`);
  const info = (await infoRes.json()) as { sub?: string; email?: string; email_verified?: boolean; name?: string };
  if (!info.sub || !info.email) throw new Error("Perfil do Google incompleto.");
  return {
    sub: info.sub,
    email: info.email.toLowerCase(),
    emailVerified: info.email_verified === true,
    name: (info.name || info.email.split("@")[0]).slice(0, 80),
  };
}
