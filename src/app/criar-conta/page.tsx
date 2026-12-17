import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AuthLayout, GoogleButton } from "@/components/AuthLayout";
import { SignupForm } from "@/components/AuthForms";
import { getCurrentUserSafe } from "@/lib/auth";
import { googleEnabled } from "@/lib/env";

export const metadata: Metadata = { title: "Criar conta" };
export const dynamic = "force-dynamic";

export default async function CriarConta() {
  if (await getCurrentUserSafe()) redirect("/app");
  return (
    <AuthLayout>
      <h1>Crie sua conta grátis</h1>
      <p className="muted">Comece a organizar suas finanças em menos de um minuto.</p>
      {googleEnabled() && (
        <>
          <GoogleButton label="Criar conta com Google" />
        </>
      )}
      <SignupForm />
      {googleEnabled() && (
        <p className="small muted" style={{ marginTop: 12 }}>
          Ao criar conta com o Google, você aceita os <Link href="/termos">Termos de Uso</Link> e a{" "}
          <Link href="/privacidade">Política de Privacidade</Link>.
        </p>
      )}
      <p className="small muted" style={{ marginTop: 16, textAlign: "center" }}>
        Já tem conta? <Link href="/entrar">Entrar</Link>
      </p>
    </AuthLayout>
  );
}
