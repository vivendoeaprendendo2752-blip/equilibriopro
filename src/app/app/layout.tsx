import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { getCurrentUser, toPublicUser, type UserRow } from "@/lib/auth";

export const metadata: Metadata = { title: "Painel", robots: { index: false } };
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  let user: UserRow | null = null;
  let problem = "";
  try {
    user = await getCurrentUser();
  } catch (err) {
    console.error("[painel]", err);
    problem = "Não foi possível conectar ao banco de dados.";
  }
  if (problem) {
    return (
      <main className="auth-wrap">
        <div className="card auth-card">
          <h1>Serviço indisponível</h1>
          <p className="muted">{problem} Tente novamente em instantes.</p>
          <p className="small muted">
            Se você administra o site, abra <Link href="/api/status">/api/status</Link> para ver o diagnóstico.
          </p>
        </div>
      </main>
    );
  }
  if (!user) redirect("/entrar");
  return <AppShell user={toPublicUser(user)}>{children}</AppShell>;
}
