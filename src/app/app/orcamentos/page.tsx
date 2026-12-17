"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useStore } from "@/components/app/store";
import { Empty, FormError, Loading, Modal, MoneyInput, PageHead, Progress, UpgradeBanner } from "@/components/app/ui";
import { api, ApiError } from "@/lib/api-client";
import { inMonth, round } from "@/lib/analytics";
import { currentMonth, lastMonths, money, monthLong, parseMoney, percent } from "@/lib/format";
import { CATEGORIES_OUT, type Budget } from "@/lib/types";

export default function Orcamentos() {
  const { data, reload, toast } = useStore();
  const [month, setMonth] = useState(currentMonth());
  const [editing, setEditing] = useState<Budget | null | undefined>(undefined);
  const [deleting, setDeleting] = useState<Budget | null>(null);
  const [upgradeMsg, setUpgradeMsg] = useState("");

  if (!data) return <Loading />;

  const max = data.limits.budgets;
  const atLimit = max !== null && data.budgets.length >= max;
  const monthTx = inMonth(data.transactions, month).filter((t) => t.type === "out");
  const spentFor = (cat: string) => round(monthTx.filter((t) => t.category === cat).reduce((s, t) => s + t.amount, 0));
  const totalLimit = round(data.budgets.reduce((s, b) => s + b.limit, 0));
  const totalSpent = round(data.budgets.reduce((s, b) => s + spentFor(b.category), 0));

  async function remove() {
    if (!deleting) return;
    try {
      await api(`/api/budgets/${deleting.id}`, "DELETE");
      await reload();
      toast("Orçamento excluído.");
    } catch (err) {
      toast((err as Error).message);
    }
    setDeleting(null);
  }

  return (
    <>
      <PageHead title="Orçamentos">
        <select className="input" style={{ width: "auto" }} value={month} onChange={(e) => setMonth(e.target.value)} aria-label="Mês">
          {lastMonths(12).reverse().map((m) => (
            <option key={m} value={m}>
              {monthLong(m)}
            </option>
          ))}
        </select>
        <button className="btn btn-primary" onClick={() => (atLimit ? setUpgradeMsg(`O plano Grátis permite até ${max} orçamentos.`) : setEditing(null))}>
          <Icon name="plus" size={16} /> Novo orçamento
        </button>
      </PageHead>

      {(atLimit || upgradeMsg) && (
        <UpgradeBanner text={upgradeMsg || `Você está usando ${data.budgets.length} de ${max} orçamentos do plano Grátis. No Pro, eles são ilimitados.`} />
      )}

      {data.budgets.length > 0 && (
        <div className="card" style={{ marginBottom: 16 }}>
          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: 8, marginBottom: 8 }}>
            <strong>Total em {monthLong(month)}</strong>
            <span className="muted">
              {money(totalSpent)} de {money(totalLimit)} ({percent(totalSpent, totalLimit)}%)
            </span>
          </div>
          <Progress value={totalSpent} max={totalLimit} />
        </div>
      )}

      {data.budgets.length === 0 ? (
        <div className="card">
          <Empty icon="wallet" title="Nenhum orçamento ainda" text="Defina um limite mensal para uma categoria (ex.: Alimentação) e acompanhe quanto já gastou.">
            <button className="btn btn-primary" onClick={() => setEditing(null)}>
              Criar orçamento
            </button>
          </Empty>
        </div>
      ) : (
        <div className="cards-grid">
          {data.budgets.map((b) => {
            const spent = spentFor(b.category);
            const left = round(b.limit - spent);
            return (
              <div className="card" key={b.id}>
                <div className="card-title">
                  <span style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
                    <span className={`tile ${["c-sun", "c-teal", "c-violet", "c-coral", "c-green"][data.budgets.indexOf(b) % 5]}`}>
                      <Icon name="wallet" size={20} />
                    </span>
                    <h3 style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{b.category}</h3>
                  </span>
                  <div>
                    <button className="icon-btn" onClick={() => setEditing(b)} aria-label={`Editar orçamento de ${b.category}`}>
                      <Icon name="edit" size={16} />
                    </button>
                    <button className="icon-btn danger" onClick={() => setDeleting(b)} aria-label={`Excluir orçamento de ${b.category}`}>
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>
                <div style={{ fontSize: 26, fontWeight: 900 }}>{money(spent)}</div>
                <div className="small muted" style={{ marginBottom: 10 }}>
                  de {money(b.limit)} ({percent(spent, b.limit)}%)
                </div>
                <Progress value={spent} max={b.limit} />
                <div className={`small ${left < 0 ? "out" : "muted"}`} style={{ marginTop: 8 }}>
                  {left >= 0 ? `Restam ${money(left)}` : `Passou ${money(-left)} do limite`}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing !== undefined && (
        <BudgetModal
          initial={editing}
          used={data.budgets.map((b) => b.category)}
          onClose={() => setEditing(undefined)}
          onUpgrade={(msg) => {
            setUpgradeMsg(msg);
            setEditing(undefined);
          }}
        />
      )}
      {deleting && (
        <Modal title="Excluir orçamento" onClose={() => setDeleting(null)}>
          <p>
            Excluir o orçamento de <strong>{deleting.category}</strong>? Suas transações não serão apagadas.
          </p>
          <div className="modal-actions">
            <button className="btn" onClick={() => setDeleting(null)}>
              Cancelar
            </button>
            <button className="btn btn-danger" onClick={remove}>
              Excluir
            </button>
          </div>
        </Modal>
      )}
    </>
  );
}

function BudgetModal({
  initial,
  used,
  onClose,
  onUpgrade,
}: {
  initial: Budget | null;
  used: string[];
  onClose: () => void;
  onUpgrade: (msg: string) => void;
}) {
  const { reload, toast, data } = useStore();
  const [category, setCategory] = useState(initial?.category ?? "");
  const [custom, setCustom] = useState("");
  const [limit, setLimit] = useState(initial ? String(initial.limit).replace(".", ",") : "");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const txCats = (data?.transactions ?? []).filter((t) => t.type === "out").map((t) => t.category);
  const options = [...new Set([...CATEGORIES_OUT, ...txCats])].filter((c) => c === initial?.category || !used.includes(c));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const value = parseMoney(limit);
    const cat = category === "__custom" ? custom.trim() : category;
    if (!cat) return setError("Escolha a categoria.");
    if (!Number.isFinite(value) || value <= 0) return setError("Informe um limite maior que zero.");
    setBusy(true);
    try {
      if (initial) await api(`/api/budgets/${initial.id}`, "PUT", { category: cat, limit: value });
      else await api("/api/budgets", "POST", { category: cat, limit: value });
      await reload();
      toast(initial ? "Orçamento atualizado." : "Orçamento criado.");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.upgrade) return onUpgrade(err.message);
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={initial ? "Editar orçamento" : "Novo orçamento"} onClose={onClose}>
      <form onSubmit={submit}>
        <FormError message={error} />
        <div className="field">
          <label htmlFor="b-cat">Categoria</label>
          <select id="b-cat" className="input" value={category} onChange={(e) => setCategory(e.target.value)} required>
            <option value="">Escolha...</option>
            {options.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
            <option value="__custom">Outra categoria...</option>
          </select>
        </div>
        {category === "__custom" && (
          <div className="field">
            <label htmlFor="b-custom">Nome da categoria</label>
            <input id="b-custom" className="input" maxLength={40} value={custom} onChange={(e) => setCustom(e.target.value)} required />
          </div>
        )}
        <div className="field">
          <label htmlFor="b-limit">Limite mensal (R$)</label>
          <MoneyInput id="b-limit" value={limit} onChange={setLimit} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Salvando..." : "Salvar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
