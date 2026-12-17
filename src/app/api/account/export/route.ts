import { requireUser } from "@/lib/auth";
import { loadAppData } from "@/lib/data";
import { handler } from "@/lib/http";

export const dynamic = "force-dynamic";

/** Exporta todos os dados da conta em JSON (direito de portabilidade da LGPD). */
export const GET = handler(async () => {
  const user = await requireUser();
  const data = await loadAppData(user);
  const payload = {
    exportadoEm: new Date().toISOString(),
    conta: { ...data.user, termosAceitosEm: user.accepted_terms_at },
    transacoes: data.transactions,
    orcamentos: data.budgets,
    metas: data.goals,
  };
  const date = new Date().toISOString().slice(0, 10);
  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="equilibriopro-dados-${date}.json"`,
      "Cache-Control": "no-store",
    },
  });
});
