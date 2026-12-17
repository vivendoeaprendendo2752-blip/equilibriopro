"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { BarChart } from "@/components/app/BarChart";
import { useStore } from "@/components/app/store";
import { Empty, Loading, PageHead, Progress } from "@/components/app/ui";
import { byCategory, monthTotals, round, sumBy } from "@/lib/analytics";
import { lastMonths, money, monthLong, percent } from "@/lib/format";

export default function Relatorios() {
  const { data } = useStore();
  const [period, setPeriod] = useState(6);
  const [catType, setCatType] = useState<"out" | "in">("out");

  if (!data) return <Loading />;

  const months = lastMonths(period);
  const first = months[0];
  const inPeriod = data.transactions.filter((t) => t.date.slice(0, 7) >= first);
  const totals = monthTotals(data.transactions, months);
  const income = sumBy(inPeriod, "in");
  const expense = sumBy(inPeriod, "out");
  const cats = byCategory(inPeriod, catType);
  const catTotal = cats.reduce((s, c) => s + c.total, 0);

  return (
    <>
      <PageHead title="Relatórios">
        <select className="input" style={{ width: "auto" }} value={period} onChange={(e) => setPeriod(Number(e.target.value))} aria-label="Período">
          <option value={3}>Últimos 3 meses</option>
          <option value={6}>Últimos 6 meses</option>
          <option value={12}>Últimos 12 meses</option>
        </select>
      </PageHead>

      {data.transactions.length === 0 ? (
        <div className="card">
          <Empty icon="chart" title="Ainda não há dados" text="Os relatórios aparecem assim que você registrar transações." />
        </div>
      ) : (
        <>
          <div className="kpi-grid" style={{ gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))" }}>
            <div className="card kpi">
              <div className="kpi-label"><span className="tile c-green"><Icon name="arrowUp" size={18} /></span> Entradas no período</div>
              <div className="kpi-value in">{money(income)}</div>
            </div>
            <div className="card kpi">
              <div className="kpi-label"><span className="tile c-coral"><Icon name="arrowDown" size={18} /></span> Saídas no período</div>
              <div className="kpi-value out">{money(expense)}</div>
            </div>
            <div className="card kpi">
              <div className="kpi-label"><span className="tile c-teal"><Icon name="wallet" size={18} /></span> Resultado</div>
              <div className={`kpi-value ${income - expense < 0 ? "out" : ""}`}>{money(round(income - expense))}</div>
            </div>
            <div className="card kpi">
              <div className="kpi-label"><span className="tile c-violet"><Icon name="chart" size={18} /></span> Média de gastos por mês</div>
              <div className="kpi-value">{money(round(expense / period))}</div>
            </div>
          </div>

          <div className="two-col">
            <div className="card">
              <div className="card-title">
                <h2>Por categoria</h2>
                <div className="segmented" style={{ width: 200 }}>
                  <button aria-pressed={catType === "out"} onClick={() => setCatType("out")}>
                    Saídas
                  </button>
                  <button aria-pressed={catType === "in"} onClick={() => setCatType("in")}>
                    Entradas
                  </button>
                </div>
              </div>
              {cats.length === 0 ? (
                <p className="muted small">Nada no período.</p>
              ) : (
                cats.map((c) => (
                  <div className="cat-row" key={c.category}>
                    <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{c.category}</span>
                    <Progress value={c.total} max={cats[0].total} plain />
                    <span className="small nowrap">
                      {money(c.total)} <span className="muted">({percent(c.total, catTotal)}%)</span>
                    </span>
                  </div>
                ))
              )}
            </div>
            <div className="card">
              <div className="card-title">
                <h2>Entradas e saídas por mês</h2>
              </div>
              <BarChart data={totals} />
            </div>
          </div>

          <div className="card" style={{ marginTop: 16 }}>
            <div className="card-title">
              <h2>Mês a mês</h2>
            </div>
            <div className="table-wrap">
              <table className="table" style={{ minWidth: 420 }}>
                <thead>
                  <tr>
                    <th>Mês</th>
                    <th style={{ textAlign: "right" }}>Entradas</th>
                    <th style={{ textAlign: "right" }}>Saídas</th>
                    <th style={{ textAlign: "right" }}>Resultado</th>
                  </tr>
                </thead>
                <tbody>
                  {[...totals].reverse().map((m) => (
                    <tr key={m.month}>
                      <td style={{ textTransform: "capitalize" }}>{monthLong(m.month)}</td>
                      <td className="amount in">{money(m.income)}</td>
                      <td className="amount out">{money(m.expense)}</td>
                      <td className={`amount ${m.balance < 0 ? "out" : ""}`}>
                        {money(m.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </>
  );
}
