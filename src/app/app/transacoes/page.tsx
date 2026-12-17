"use client";

import { useMemo, useState } from "react";
import { Icon } from "@/components/Icon";
import { TransactionModal } from "@/components/app/TransactionModal";
import { useStore } from "@/components/app/store";
import { Empty, Loading, Modal, PageHead } from "@/components/app/ui";
import { api } from "@/lib/api-client";
import { round, sumBy } from "@/lib/analytics";
import { currentMonth, dateBR, money, monthLong } from "@/lib/format";
import type { Transaction } from "@/lib/types";

export default function Transacoes() {
  const { data, reload, toast } = useStore();
  const [month, setMonth] = useState(currentMonth());
  const [category, setCategory] = useState("");
  const [type, setType] = useState<"" | "in" | "out">("");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Transaction | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Transaction | null>(null);
  const [busy, setBusy] = useState(false);

  const months = useMemo(() => {
    const set = new Set((data?.transactions ?? []).map((t) => t.date.slice(0, 7)));
    set.add(currentMonth());
    return [...set].sort().reverse();
  }, [data]);

  const categories = useMemo(() => [...new Set((data?.transactions ?? []).map((t) => t.category))].sort(), [data]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return (data?.transactions ?? []).filter(
      (t) =>
        (!month || t.date.startsWith(month)) &&
        (!category || t.category === category) &&
        (!type || t.type === type) &&
        (!q || t.description.toLowerCase().includes(q) || t.category.toLowerCase().includes(q)),
    );
  }, [data, month, category, type, query]);

  if (!data) return <Loading />;

  const income = sumBy(filtered, "in");
  const expense = sumBy(filtered, "out");

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      await api(`/api/transactions/${deleting.id}`, "DELETE");
      await reload();
      toast("Transação excluída.");
      setDeleting(null);
    } catch (err) {
      toast((err as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <PageHead title="Transações">
        <button className="btn btn-primary" onClick={() => setEditing(null)}>
          <Icon name="plus" size={16} /> Nova transação
        </button>
      </PageHead>

      <div className="filters">
        <div className="search">
          <Icon name="search" size={16} />
          <input className="input" placeholder="Buscar por descrição ou categoria" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Buscar" />
        </div>
        <select className="input" value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Mês">
          <option value="">Todos os meses</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {monthLong(m)}
            </option>
          ))}
        </select>
        <select className="input" value={category} onChange={(e) => setCategory(e.target.value)} aria-label="Categoria">
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <select className="input" value={type} onChange={(e) => setType(e.target.value as "" | "in" | "out")} aria-label="Tipo">
          <option value="">Entradas e saídas</option>
          <option value="in">Só entradas</option>
          <option value="out">Só saídas</option>
        </select>
      </div>

      <div className="kpi-grid kpi-3">
        <div className="card kpi">
          <div className="kpi-label"><span className="tile c-green"><Icon name="arrowUp" size={18} /></span> Entradas</div>
          <div className="kpi-value in">{money(income)}</div>
        </div>
        <div className="card kpi">
          <div className="kpi-label"><span className="tile c-coral"><Icon name="arrowDown" size={18} /></span> Saídas</div>
          <div className="kpi-value out">{money(expense)}</div>
        </div>
        <div className="card kpi">
          <div className="kpi-label"><span className="tile c-teal"><Icon name="wallet" size={18} /></span> Resultado</div>
          <div className={`kpi-value ${income - expense < 0 ? "out" : ""}`}>{money(round(income - expense))}</div>
        </div>
      </div>

      <div className="card">
        {filtered.length === 0 ? (
          <Empty
            icon="list"
            title="Nenhuma transação encontrada"
            text={data.transactions.length ? "Tente mudar os filtros ou a busca." : "Adicione sua primeira entrada ou saída."}
          />
        ) : (
          <div className="table-wrap">
            <table className="table tx">
              <thead>
                <tr>
                  <th>Data</th>
                  <th>Descrição</th>
                  <th>Categoria</th>
                  <th style={{ textAlign: "right" }}>Valor</th>
                  <th>
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <tr key={t.id}>
                    <td className="cell-date nowrap">{dateBR(t.date)}</td>
                    <td className="cell-desc">{t.description}</td>
                    <td className="cell-cat">
                      <span className={`badge ${t.type === "in" ? "badge-in" : "badge-out"}`}>{t.category}</span>
                    </td>
                    <td className={`amount ${t.type}`}>
                      {t.type === "in" ? "+" : "−"} {money(t.amount)}
                    </td>
                    <td className="actions">
                      <button className="icon-btn" onClick={() => setEditing(t)} aria-label={`Editar ${t.description}`}>
                        <Icon name="edit" size={16} />
                      </button>
                      <button className="icon-btn danger" onClick={() => setDeleting(t)} aria-label={`Excluir ${t.description}`}>
                        <Icon name="trash" size={16} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
      <p className="small muted" style={{ marginTop: 10 }}>
        {filtered.length} transação(ões) exibida(s).
      </p>

      {editing !== undefined && <TransactionModal initial={editing} onClose={() => setEditing(undefined)} />}
      {deleting && (
        <Modal title="Excluir transação" onClose={() => setDeleting(null)}>
          <p>
            Excluir <strong>{deleting.description}</strong> ({money(deleting.amount)}, {dateBR(deleting.date)})? Esta ação não pode ser desfeita.
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setDeleting(null)}>
              Cancelar
            </button>
            <button className="btn btn-danger" onClick={confirmDelete} disabled={busy}>
              {busy ? "Excluindo..." : "Excluir"}
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}
