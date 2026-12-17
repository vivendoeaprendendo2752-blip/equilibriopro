import "server-only";
import { cookies } from "next/headers";
import { appUrl } from "./env";
import { check, db } from "./db";
import { randomToken, sha256 } from "./crypto";
import { HttpError } from "./http";
import type { Plan, PublicUser } from "./types";

export const SESSION_COOKIE = "eq_session";
const SESSION_DAYS = 30;

export interface UserRow {
  id: string;
  email: string;
  name: string;
  password_hash: string | null;
  google_sub: string | null;
  plan: Plan;
  accepted_terms_at: string | null;
  created_at: string;
}

export const USER_COLUMNS = "id,email,name,password_hash,google_sub,plan,accepted_terms_at,created_at";

export function toPublicUser(u: UserRow): PublicUser {
  return {
    id: u.id,
    email: u.email,
    name: u.name,
    plan: u.plan === "pro" ? "pro" : "free",
    hasPassword: Boolean(u.password_hash),
    hasGoogle: Boolean(u.google_sub),
    createdAt: u.created_at,
  };
}

function secureCookies() {
  return appUrl().startsWith("https://") || process.env.NODE_ENV === "production";
}

/** Cria uma sessão no banco (só o sha256 do token) e grava o cookie. */
export async function createSession(userId: string) {
  const token = randomToken(32);
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);
  check(
    await db()
      .from("sessions")
      .insert({ id: sha256(token), user_id: userId, expires_at: expires.toISOString() }),
  );
  const jar = await cookies();
  jar.set(SESSION_COOKIE, token, {
    httpOnly: true,
    secure: secureCookies(),
    sameSite: "lax",
    path: "/",
    expires,
  });
}

export async function destroySession() {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (token) {
    await db().from("sessions").delete().eq("id", sha256(token));
  }
  jar.set(SESSION_COOKIE, "", { httpOnly: true, secure: secureCookies(), sameSite: "lax", path: "/", maxAge: 0 });
}

/** Usuário logado (ou null). Funciona em páginas do servidor e em rotas da API. */
export async function getCurrentUser(): Promise<UserRow | null> {
  const jar = await cookies();
  const token = jar.get(SESSION_COOKIE)?.value;
  if (!token || token.length > 200) return null;
  const id = sha256(token);
  const { data: session, error } = await db()
    .from("sessions")
    .select("user_id,expires_at")
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error(error.message);
  if (!session) return null;
  if (new Date(session.expires_at).getTime() < Date.now()) {
    await db().from("sessions").delete().eq("id", id);
    return null;
  }
  const { data: user, error: userError } = await db()
    .from("users")
    .select(USER_COLUMNS)
    .eq("id", session.user_id)
    .maybeSingle();
  if (userError) throw new Error(userError.message);
  return (user as UserRow | null) ?? null;
}

/** Igual a getCurrentUser, mas responde 401 se não houver login. */
export async function requireUser(): Promise<UserRow> {
  const user = await getCurrentUser();
  if (!user) throw new HttpError(401, "Sua sessão expirou. Entre novamente.");
  return user;
}

export async function findUserByEmail(email: string): Promise<UserRow | null> {
  const { data, error } = await db().from("users").select(USER_COLUMNS).ilike("email", escapeLike(email)).limit(1);
  if (error) throw new Error(error.message);
  return ((data as UserRow[] | null) ?? [])[0] ?? null;
}

/** Escapa caracteres especiais do ILIKE, para a busca ser exata (sem diferenciar maiúsculas). */
function escapeLike(value: string) {
  return value.replace(/[\\%_]/g, (c) => "\\" + c);
}

/** Versão que nunca lança erro (para páginas públicas): se o banco falhar, considera "sem login". */
export async function getCurrentUserSafe(): Promise<UserRow | null> {
  try {
    return await getCurrentUser();
  } catch {
    return null;
  }
}
