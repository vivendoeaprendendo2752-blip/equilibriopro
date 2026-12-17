import { money, monthShort } from "@/lib/format";

export function BarChart({ data }: { data: { month: string; income: number; expense: number }[] }) {
  const max = Math.max(1, ...data.flatMap((d) => [d.income, d.expense]));
  return (
    <div>
      <div className="bars" role="img" aria-label="Gráfico de entradas e saídas por mês">
        {data.map((d) => (
          <div className="bar-group" key={d.month}>
            <div className="bar-pair">
              <div className="bar in" style={{ height: `${(d.income / max) * 100}%` }} title={`Entradas em ${monthShort(d.month)}: ${money(d.income)}`} />
              <div className="bar out" style={{ height: `${(d.expense / max) * 100}%` }} title={`Saídas em ${monthShort(d.month)}: ${money(d.expense)}`} />
            </div>
            <span className="bar-label">{monthShort(d.month)}</span>
          </div>
        ))}
      </div>
      <div className="legend">
        <span>
          <i style={{ background: "var(--in)" }} /> Entradas
        </span>
        <span>
          <i style={{ background: "var(--out)" }} /> Saídas
        </span>
      </div>
    </div>
  );
}
