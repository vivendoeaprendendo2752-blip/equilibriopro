"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useStore } from "@/components/app/store";
import { Empty, FormError, Loading, Modal, MoneyInput, PageHead, Progress, UpgradeBanner } from "@/components/app/ui";
import { api, ApiError } from "@/lib/api-client";
import { round } from "@/lib/analytics";
import { dateBR, money, parseMoney, percent, today } from "@/lib/format";
import { GOAL_ICONS, type Goal } from "@/lib/types";

const ICON_LABELS: Record<string, string> = {
  target: "Alvo",
  home: "Casa",
  car: "Carro",
  plane: "Viagem",
  graduation: "Estudos",
  shield: "Reserva",
  heart: "Saúde",
  gift: "Presente",
};

function monthsUntil(due: string) {
  const now = new Date();
  const d = new Date(due + "T00:00:00");
  return (d.getFullYear() - now.getFullYear()) * 12 + (d.getMonth() - now.getMonth());
}

export default function Metas() {
  const { data, reload, toast } = useStore();
  const [editing, setEditing] = useState<Goal | null | undefined>(undefined);
  const [depositing, setDepositing] = useState<Goal | null>(null);
  const [history, setHistory] = useState<Goal | null>(null);
  const [deleting, setDeleting] = useState<Goal | null>(null);
  const [upgradeMsg, setUpgradeMsg] = useState("");

  if (!data) return <Loading />;
  const max = data.limits.goals;
  const atLimit = max !== null && data.goals.length >= max;

  async function remove() {
    if (!deleting) return;
    try {
      await api(`/api/goals/${deleting.id}`, "DELETE");
      await reload();
      toast("Meta excluída.");
    } catch (err) {
      toast((err as Error).message);
    }
    setDeleting(null);
  }

  return (
    <>
      <PageHead title="Metas">
        <button className="btn btn-primary" onClick={() => (atLimit ? setUpgradeMsg(`O plano Grátis permite até ${max} metas.`) : setEditing(null))}>
          <Icon name="plus" size={16} /> Nova meta
        </button>
      </PageHead>

      {(atLimit || upgradeMsg) && (
        <UpgradeBanner text={upgradeMsg || `Você está usando ${data.goals.length} de ${max} metas do plano Grátis. No Pro, elas são ilimitadas.`} />
      )}

      {data.goals.length === 0 ? (
        <div className="card">
          <Empty icon="target" title="Nenhuma meta ainda" text="Crie uma meta (ex.: reserva de emergência ou viagem) e registre cada valor guardado.">
            <button className="btn btn-primary" onClick={() => setEditing(null)}>
              Criar meta
            </button>
          </Empty>
        </div>
      ) : (
        <div className="cards-grid">
          {data.goals.map((g) => {
            const left = round(Math.max(0, g.target - g.saved));
            const months = g.due ? monthsUntil(g.due) : null;
            const perMonth = months && months > 0 && left > 0 ? round(left / months) : null;
            const done = g.saved >= g.target;
            return (
              <div className="card" key={g.id}>
                <div className="card-title">
                  <span style={{ display: "flex", gap: 10, alignItems: "center", minWidth: 0 }}>
                    <span className={`goal-icon tile ${["c-coral", "c-teal", "c-sun", "c-violet", "c-green"][data.goals.indexOf(g) % 5]}`}>
                      <Icon name={g.icon} />
                    </span>
                    <h3 style={{ overflow: "hidden", textOverflow: "ellipsis" }}>{g.name}</h3>
                  </span>
                  <div className="nowrap">
                    <button className="icon-btn" onClick={() => setEditing(g)} aria-label={`Editar meta ${g.name}`}>
                      <Icon name="edit" size={16} />
                    </button>
                    <button className="icon-btn danger" onClick={() => setDeleting(g)} aria-label={`Excluir meta ${g.name}`}>
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 8, gap: 8 }}>
                  <span style={{ fontSize: 26, fontWeight: 900 }}>{money(g.saved)}</span>
                  <span className="small muted">de {money(g.target)}</span>
                </div>
                <Progress value={g.saved} max={g.target} />
                <div className="small muted" style={{ margin: "10px 0 14px" }}>
                  {done ? (
                    <span className="in">Meta alcançada!</span>
                  ) : (
                    <>
                      {percent(g.saved, g.target)}% · faltam {money(left)}
                      {g.due && <> · até {dateBR(g.due)}</>}
                      {perMonth && (
                        <>
                          <br />
                          Guarde cerca de {money(perMonth)} por mês para chegar lá.
                        </>
                      )}
                      {months !== null && months <= 0 && <><br /><span className="out">O prazo já passou.</span></>}
                    </>
                  )}
                </div>
                <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                  <button className="btn btn-primary btn-sm" onClick={() => setDepositing(g)}>
                    <Icon name="plus" size={14} /> Guardar / retirar
                  </button>
                  <button className="btn btn-sm" onClick={() => setHistory(g)}>
                    Histórico ({g.log.length})
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {editing !== undefined && (
        <GoalModal
          initial={editing}
          onClose={() => setEditing(undefined)}
          onUpgrade={(msg) => {
            setUpgradeMsg(msg);
            setEditing(undefined);
          }}
        />
      )}
      {depositing && <DepositModal goal={depositing} onClose={() => setDepositing(null)} />}
      {history && (
        <Modal title={`Histórico: ${history.name}`} onClose={() => setHistory(null)}>
          {history.log.length === 0 ? (
            <p className="muted">Nenhum depósito registrado ainda.</p>
          ) : (
            [...history.log].reverse().map((e) => (
              <div className="list-item" key={e.id}>
                <div>
                  <div>{dateBR(e.date)}</div>
                  {e.note && <div className="small muted">{e.note}</div>}
                </div>
                <strong className={e.amount >= 0 ? "in" : "out"}>
                  {e.amount >= 0 ? "+" : "−"} {money(Math.abs(e.amount))}
                </strong>
              </div>
            ))
          )}
        </Modal>
      )}
      {deleting && (
        <Modal title="Excluir meta" onClose={() => setDeleting(null)}>
          <p>
            Excluir a meta <strong>{deleting.name}</strong> e todo o seu histórico? Esta ação não pode ser desfeita.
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

function GoalModal({ initial, onClose, onUpgrade }: { initial: Goal | null; onClose: () => void; onUpgrade: (msg: string) => void }) {
  const { reload, toast } = useStore();
  const [name, setName] = useState(initial?.name ?? "");
  const [target, setTarget] = useState(initial ? String(initial.target).replace(".", ",") : "");
  const [due, setDue] = useState(initial?.due ?? "");
  const [icon, setIcon] = useState(initial?.icon ?? "target");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const value = parseMoney(target);
    if (!Number.isFinite(value) || value <= 0) return setError("Informe um valor alvo maior que zero.");
    setBusy(true);
    try {
      const body = { name, target: value, due: due || null, icon };
      if (initial) await api(`/api/goals/${initial.id}`, "PUT", body);
      else await api("/api/goals", "POST", body);
      await reload();
      toast(initial ? "Meta atualizada." : "Meta criada.");
      onClose();
    } catch (err) {
      if (err instanceof ApiError && err.upgrade) return onUpgrade(err.message);
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={initial ? "Editar meta" : "Nova meta"} onClose={onClose}>
      <form onSubmit={submit}>
        <FormError message={error} />
        <div className="field">
          <label htmlFor="g-name">Nome da meta</label>
          <input id="g-name" className="input" required maxLength={60} placeholder="Ex.: Reserva de emergência" value={name} onChange={(e) => setName(e.target.value)} autoFocus />
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="g-target">Valor alvo (R$)</label>
            <MoneyInput id="g-target" value={target} onChange={setTarget} />
          </div>
          <div className="field">
            <label htmlFor="g-due">Prazo (opcional)</label>
            <input id="g-due" type="date" className="input" value={due} onChange={(e) => setDue(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <span className="label">Ícone</span>
          <div className="icon-picker">
            {GOAL_ICONS.map((i) => (
              <button type="button" key={i} aria-pressed={icon === i} onClick={() => setIcon(i)} aria-label={ICON_LABELS[i]} title={ICON_LABELS[i]}>
                <Icon name={i} />
              </button>
            ))}
          </div>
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

function DepositModal({ goal, onClose }: { goal: Goal; onClose: () => void }) {
  const { reload, toast } = useStore();
  const [mode, setMode] = useState<"in" | "out">("in");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(today());
  const [note, setNote] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const value = parseMoney(amount);
    if (!Number.isFinite(value) || value <= 0) return setError("Informe um valor maior que zero.");
    setBusy(true);
    try {
      await api(`/api/goals/${goal.id}/deposit`, "POST", { amount: mode === "in" ? value : -value, date, note: note || undefined });
      await reload();
      toast(mode === "in" ? "Valor guardado na meta." : "Retirada registrada.");
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={goal.name} onClose={onClose}>
      <form onSubmit={submit}>
        <FormError message={error} />
        <p className="small muted">
          Guardado até agora: <strong>{money(goal.saved)}</strong> de {money(goal.target)}
        </p>
        <div className="field">
          <div className="segmented">
            <button type="button" aria-pressed={mode === "in"} onClick={() => setMode("in")}>
              Guardar
            </button>
            <button type="button" aria-pressed={mode === "out"} onClick={() => setMode("out")}>
              Retirar
            </button>
          </div>
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="d-amount">Valor (R$)</label>
            <MoneyInput id="d-amount" value={amount} onChange={setAmount} autoFocus />
          </div>
          <div className="field">
            <label htmlFor="d-date">Data</label>
            <input id="d-date" type="date" className="input" required value={date} onChange={(e) => setDate(e.target.value)} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="d-note">Observação (opcional)</label>
          <input id="d-note" className="input" maxLength={80} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-primary" disabled={busy}>
            {busy ? "Salvando..." : "Confirmar"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
