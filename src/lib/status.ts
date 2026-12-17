import "server-only";
import { createClient } from "@supabase/supabase-js";
import { emailEnabled, env, googleEnabled } from "./env";

/** Diagnóstico da configuração, sem revelar nenhum segredo. */
export async function getStatus() {
  const e = env();
  const result = {
    database: "ok" as string,
    supabaseUrl: "falta definir SUPABASE_URL" as string,
    supabaseKey: "definida" as string,
    appUrl: e.appUrl || "falta definir APP_URL (o site usa o endereço da requisição)",
    googleLogin: googleEnabled() ? "ativado" : "desativado (GOOGLE_CLIENT_ID e GOOGLE_CLIENT_SECRET não definidas)",
    email: emailEnabled() ? "ativado (Resend)" : "desativado: links de recuperação de senha vão para o log do servidor",
  };

  let urlOk = false;
  if (e.supabaseUrl) {
    try {
      const u = new URL(e.supabaseUrl);
      result.supabaseUrl = u.host;
      if (u.protocol !== "https:") result.supabaseUrl = `${u.host} (erro: a URL precisa começar com https://)`;
      else urlOk = true;
    } catch {
      result.supabaseUrl = "inválida: copie a Project URL do Supabase (ex.: https://abcd.supabase.co)";
    }
  }

  let keyOk = false;
  const key = e.supabaseKey;
  if (!key) result.supabaseKey = "falta definir SUPABASE_SECRET_KEY";
  else if (key.startsWith("sb_publishable_"))
    result.supabaseKey = "errada: esta é a chave publishable. Use a Secret key (começa com sb_secret_)";
  else if (key.startsWith("eyJ") && jwtRole(key) === "anon")
    result.supabaseKey = "errada: esta é a chave anon (pública). Use a Secret key (sb_secret_) ou a service_role";
  else keyOk = true;

  if (e.appUrl && !/^https?:\/\//.test(e.appUrl)) result.appUrl = `${e.appUrl} (erro: precisa começar com https://)`;

  if (!urlOk || !keyOk) {
    result.database = "não testado: corrija SUPABASE_URL e SUPABASE_SECRET_KEY primeiro";
    return result;
  }

  try {
    const client = createClient(e.supabaseUrl, key, { auth: { persistSession: false, autoRefreshToken: false } });
    const tables = ["users", "sessions", "password_resets", "transactions", "budgets", "goals"];
    for (const table of tables) {
      const { error, status } = await client.from(table).select("*", { head: true, count: "exact" }).limit(1);
      if (error) {
        result.database = explainDbError(error.code, error.message, status, table);
        return result;
      }
    }
  } catch (err) {
    result.database = `erro de rede: não foi possível falar com o Supabase (${(err as Error).message}). Confira a SUPABASE_URL.`;
  }
  return result;
}

function explainDbError(code: string | undefined, message: string, status: number, table: string) {
  const msg = message || "";
  if (code === "PGRST205" || code === "42P01" || /does not exist|schema cache/i.test(msg))
    return `tabelas não criadas: a tabela "${table}" não existe. Rode o arquivo supabase/schema.sql no SQL Editor do Supabase.`;
  if (status === 401 || /invalid api key|jwt|apikey/i.test(msg))
    return "chave recusada: o Supabase não aceitou a SUPABASE_SECRET_KEY. Copie de novo a Secret key do projeto certo.";
  if (code === "42501" || status === 403 || /permission denied/i.test(msg))
    return "acesso recusado: a chave não tem permissão. Use a Secret key (sb_secret_), não a publishable.";
  if (status === 0 || /fetch failed|network/i.test(msg))
    return "erro de rede: não foi possível falar com o Supabase. Confira a SUPABASE_URL.";
  return `erro do banco (${code || status}): ${msg}`;
}

function jwtRole(token: string): string | null {
  try {
    const payload = token.split(".")[1];
    const json = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return typeof json.role === "string" ? json.role : null;
  } catch {
    return null;
  }
}
