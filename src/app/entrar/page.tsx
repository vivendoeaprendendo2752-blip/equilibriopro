import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout, GoogleButton } from "@/components/AuthLayout";
import { LoginForm } from "@/components/AuthForms";
import { getCurrentUserSafe } from "@/lib/auth";
import { googleEnabled } from "@/lib/env";

export const metadata: Metadata = { title: "Entrar" };
export const dynamic = "force-dynamic";

const ERRORS: Record<string, string> = {
  google: "Não foi possível entrar com o Google. Tente novamente.",
  "google-email": "Seu e-mail no Google não está verificado. Entre com e-mail e senha.",
  "google-desativado": "O login com Google não está ativado neste site.",
};

export default async function Entrar({ searchParams }: { searchParams: Promise<{ erro?: string }> }) {
  if (await getCurrentUserSafe()) redirect("/app");
  const { erro } = await searchParams;
  const message = erro ? ERRORS[erro] : undefined;
  return (
    <AuthLayout>
      <h1>Entrar</h1>
      <p className="muted">Que bom ver você de novo.</p>
      {message && <div className="alert alert-error">{message}</div>}
      {googleEnabled() && <GoogleButton label="Entrar com Google" />}
      <LoginForm />
      <p className="small muted" style={{ marginTop: 16, textAlign: "center" }}>
        Ainda não tem conta? <Link href="/criar-conta">Criar conta grátis</Link>
      </p>
    </AuthLayout>
  );
}
