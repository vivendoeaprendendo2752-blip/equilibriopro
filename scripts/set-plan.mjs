#!/usr/bin/env node
// Troca o plano de um usuário (Grátis ou Pro) direto no banco.
// Uso:  npm run set-plan -- email@exemplo.com pro
//       npm run set-plan -- email@exemplo.com free
// Precisa de SUPABASE_URL e SUPABASE_SECRET_KEY (no .env.local ou no terminal).

import { readFileSync, existsSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

function loadEnvFile(path) {
  if (!existsSync(path)) return;
  for (const line of readFileSync(path, "utf8").split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$/);
    if (!m || process.env[m[1]]) continue;
    process.env[m[1]] = m[2].replace(/^["']|["']$/g, "");
  }
}
loadEnvFile(".env.local");
loadEnvFile(".env");

const [email, plan] = process.argv.slice(2);
if (!email || !["pro", "free"].includes(plan)) {
  console.error("Uso: npm run set-plan -- email@exemplo.com pro|free");
  process.exit(1);
}

const url = (process.env.SUPABASE_URL || "").trim();
const key = (process.env.SUPABASE_SECRET_KEY || "").trim();
if (!url || !key) {
  console.error("Defina SUPABASE_URL e SUPABASE_SECRET_KEY no arquivo .env.local.");
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const pattern = email.trim().toLowerCase().replace(/[\\%_]/g, (c) => "\\" + c);
const { data, error } = await db.from("users").update({ plan }).ilike("email", pattern).select("email,plan");

if (error) {
  console.error("Erro:", error.message);
  process.exit(1);
}
if (!data || data.length === 0) {
  console.error(`Nenhum usuário encontrado com o e-mail ${email}.`);
  process.exit(1);
}
console.log(`Pronto: ${data[0].email} agora está no plano ${data[0].plan === "pro" ? "Pro" : "Grátis"}.`);
