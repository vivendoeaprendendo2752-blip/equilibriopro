import type { Metadata } from "next";
import { AuthLayout } from "@/components/AuthLayout";
import { ResetForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Criar nova senha", referrer: "no-referrer" };
export const dynamic = "force-dynamic";

export default async function RedefinirSenha({ searchParams }: { searchParams: Promise<{ token?: string }> }) {
  const { token } = await searchParams;
  return (
    <AuthLayout>
      <h1>Criar nova senha</h1>
      <p className="muted">Escolha uma senha nova com pelo menos 8 caracteres.</p>
      <ResetForm token={typeof token === "string" ? token : ""} />
    </AuthLayout>
  );
}
