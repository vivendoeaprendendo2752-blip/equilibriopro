import "server-only";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { env } from "./env";

let cached: { key: string; client: SupabaseClient } | null = null;

export class ConfigError extends Error {}

/** Cliente do Supabase usado SOMENTE no servidor, com a chave secreta. */
export function db(): SupabaseClient {
  const { supabaseUrl, supabaseKey } = env();
  if (!supabaseUrl || !supabaseKey) {
    throw new ConfigError("Banco de dados não configurado (SUPABASE_URL / SUPABASE_SECRET_KEY). Veja /api/status.");
  }
  const cacheKey = supabaseUrl + "|" + supabaseKey;
  if (cached?.key === cacheKey) return cached.client;
  const client = createClient(supabaseUrl, supabaseKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  cached = { key: cacheKey, client };
  return client;
}

type DbResult<T> = { data: T; error: { message: string; code?: string } | null };

/** Devolve os dados ou lança erro se a consulta falhou. */
export function check<T>(res: DbResult<T>): T {
  if (res.error) {
    const err = new Error(res.error.message) as Error & { code?: string };
    err.code = res.error.code;
    throw err;
  }
  return res.data;
}
