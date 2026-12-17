import type { Metadata } from "next";
import Link from "next/link";
import { AuthLayout } from "@/components/AuthLayout";
import { ForgotForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Esqueci minha senha" };

export default function EsqueciSenha() {
  return (
    <AuthLayout>
      <h1>Esqueceu a senha?</h1>
      <p className="muted">Informe seu e-mail e enviaremos um link para você criar uma nova senha.</p>
      <ForgotForm />
      <p className="small muted" style={{ marginTop: 16, textAlign: "center" }}>
        Lembrou? <Link href="/entrar">Voltar para entrar</Link>
      </p>
    </AuthLayout>
  );
}
