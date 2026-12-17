"use client";

import Link from "next/link";
import { useState } from "react";
import { Icon } from "@/components/Icon";
import { BarChart } from "@/components/app/BarChart";
import { TransactionModal } from "@/components/app/TransactionModal";
import { useStore } from "@/components/app/store";
import { Empty, Loading, PageHead, Progress } from "@/components/app/ui";
import { api } from "@/lib/api-client";
import { byCategory, inMonth, monthTotals, round, sumBy } from "@/lib/analytics";
import { currentMonth, dateBR, lastMonths, money, monthLong, percent } from "@/lib/format";

export default function Overview() {
  const { data, reload, toast } = useStore();
  const [adding, setAdding] = useState(false);
  const [loadingSample, setLoadingSample] = useState(false);

  if (!data) return <Loading />;

  const month = currentMonth();
  const monthTx = inMonth(data.transactions, month);
  const income = sumBy(monthTx, "in");
  const expense = sumBy(monthTx, "out");
  const balance = round(sumBy(data.transactions, "in") - sumBy(data.transactions, "out"));
  const savingsRate = income > 0 ? percent(income - expense, income) : 0;
  const chart = monthTotals(data.transactions, lastMonths(6));
  const categories = byCategory(monthTx).slice(0, 5);
  const recent = data.transactions.slice(0, 6);
  const isEmpty = data.transactions.length === 0 && data.budgets.length === 0 && data.goals.length === 0;

  async function loadSample() {
    setLoadingSample(true);
    try {
      await api("/api/sample-data", "POST");
      await reload();
      toast("Dados de exemplo carregados.");
    } catch (err) {
      toast((err as Error).message);
    } finally {
      setLoadingSample(false);
    }
  }

  return (
    <>
      <PageHead title={`Olá${data.user.name ? `, ${data.user.name.split(" ")[0]}` : ""}`}>
        <button className="btn btn-primary" onClick={() => setAdding(true)}>
          <Icon name="plus" size={16} /> Nova transação
        </button>
      </PageHead>

      {isEmpty && (
        <div className="card" style={{ marginBottom: 16 }}>
          <Empty icon="sparkle" title="Bem-vindo ao equilíbriopro!" text="Comece adicionando sua primeira transação, ou carregue dados de exemplo para conhecer o painel.">
            <div style={{ display: "flex", gap: 10, justifyContent: "center", flexWrap: "wrap" }}>
              <button className="btn btn-primary" onClick={() => setAdding(true)}>
                Adicionar transação
              </button>
              <button className="btn" onClick={loadSample} disabled={loadingSample}>
                {loadingSample ? "Carregando..." : "Carregar dados de exemplo"}
              </button>
            </div>
          </Empty>
        </div>
      )}

      <p className="muted" style={{ marginTop: -8 }}>
        Resumo de {monthLong(month)}
      </p>

      <div className="kpi-grid">
        <div className="card kpi kpi-hero">
          <div className="kpi-label">
            <span className="tile"><Icon name="wallet" size={18} /></span> Saldo total
          </div>
          <div className={`kpi-value ${balance < 0 ? "out" : ""}`}>{money(balance)}</div>
        </div>
        <div className="card kpi">
          <div className="kpi-label">
            <span className="tile c-green"><Icon name="arrowUp" size={18} /></span> Entradas do mês
          </div>
          <div className="kpi-value in">{money(income)}</div>
        </div>
        <div className="card kpi">
          <div className="kpi-label">
            <span className="tile c-coral"><Icon name="arrowDown" size={18} /></span> Saídas do mês
          </div>
          <div className="kpi-value out">{money(expense)}</div>
        </div>
        <div className="card kpi">
          <div className="kpi-label">
            <span className="tile c-sun"><Icon name="target" size={18} /></span> Economia do mês
          </div>
          <div className="kpi-value">{income > 0 ? `${savingsRate}%` : "–"}</div>
          <div className="small muted">{money(round(income - expense))}</div>
        </div>
      </div>

      <div className="two-col">
        <div className="grid">
          <div className="card">
            <div className="card-title">
              <h2>Últimos 6 meses</h2>
              <Link href="/app/relatorios" className="small">
                Ver relatórios
              </Link>
            </div>
            <BarChart data={chart} />
          </div>

          <div className="card">
            <div className="card-title">
              <h2>Últimas transações</h2>
              <Link href="/app/transacoes" className="small">
                Ver todas
              </Link>
            </div>
            {recent.length === 0 ? (
              <p className="muted small">Nenhuma transação ainda.</p>
            ) : (
              recent.map((t) => (
                <div className="list-item" key={t.id}>
                  <div style={{ minWidth: 0 }}>
                    <div style={{ fontWeight: 600, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{t.description}</div>
                    <div className="small muted">
                      {dateBR(t.date)} · {t.category}
                    </div>
                  </div>
                  <strong className={`nowrap ${t.type}`}>
                    {t.type === "in" ? "+" : "−"} {money(t.amount)}
                  </strong>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="grid" style={{ alignContent: "start" }}>
          <div className="card">
            <div className="card-title">
              <h2>Gastos por categoria</h2>
            </div>
            {categories.length === 0 ? (
              <p className="muted small">Sem saídas neste mês.</p>
            ) : (
              categories.map((c) => (
                <div className="cat-row" key={c.category}>
                  <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.category}</span>
                  <Progress value={c.total} max={categories[0].total} plain />
                  <span className="small muted nowrap">{money(c.total)}</span>
                </div>
              ))
            )}
          </div>

          <div className="card">
            <div className="card-title">
              <h2>Orçamentos do mês</h2>
              <Link href="/app/orcamentos" className="small">
                Gerenciar
              </Link>
            </div>
            {data.budgets.length === 0 ? (
              <p className="muted small">
                Nenhum orçamento. <Link href="/app/orcamentos">Criar um</Link>
              </p>
            ) : (
              data.budgets.map((b) => {
                const spent = round(monthTx.filter((t) => t.type === "out" && t.category === b.category).reduce((s, t) => s + t.amount, 0));
                return (
                  <div key={b.id} style={{ padding: "8px 0" }}>
                    <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 6 }}>
                      <span>{b.category}</span>
                      <span className={spent > b.limit ? "out" : "muted"}>
                        {money(spent)} / {money(b.limit)}
                      </span>
                    </div>
                    <Progress value={spent} max={b.limit} />
                  </div>
                );
              })
            )}
          </div>

          <div className="card">
            <div className="card-title">
              <h2>Metas</h2>
              <Link href="/app/metas" className="small">
                Ver metas
              </Link>
            </div>
            {data.goals.length === 0 ? (
              <p className="muted small">
                Nenhuma meta. <Link href="/app/metas">Criar uma</Link>
              </p>
            ) : (
              data.goals.map((g) => (
                <div key={g.id} style={{ padding: "8px 0" }}>
                  <div style={{ display: "flex", justifyContent: "space-between", fontSize: 14, marginBottom: 6, gap: 8 }}>
                    <span style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <Icon name={g.icon} size={16} /> {g.name}
                    </span>
                    <span className="muted">{percent(g.saved, g.target)}%</span>
                  </div>
                  <Progress value={g.saved} max={g.target} />
                </div>
              ))
            )}
          </div>
        </div>
      </div>

      {adding && <TransactionModal onClose={() => setAdding(false)} />}
    </>
  );
}
