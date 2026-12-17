"use client";

import { useState } from "react";
import { api } from "@/lib/api-client";
import { parseMoney, today } from "@/lib/format";
import { CATEGORIES_IN, CATEGORIES_OUT, type Transaction } from "@/lib/types";
import { useStore } from "./store";
import { FormError, Modal, MoneyInput } from "./ui";

export function TransactionModal({ initial, onClose }: { initial?: Transaction | null; onClose: () => void }) {
  const { reload, toast, data } = useStore();
  const [type, setType] = useState<"in" | "out">(initial?.type ?? "out");
  const [form, setForm] = useState({
    date: initial?.date ?? today(),
    description: initial?.description ?? "",
    category: initial?.category ?? "",
    amount: initial ? String(initial.amount).replace(".", ",") : "",
  });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  // Categorias padrão + as que a pessoa já usou.
  const base = type === "in" ? CATEGORIES_IN : CATEGORIES_OUT;
  const used = (data?.transactions ?? []).filter((t) => t.type === type).map((t) => t.category);
  const categories = [...new Set([...base, ...used, ...(form.category ? [form.category] : [])])];

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    const amount = parseMoney(form.amount);
    if (!Number.isFinite(amount) || amount <= 0) return setError("Informe um valor maior que zero.");
    if (!form.category) return setError("Escolha a categoria.");
    setBusy(true);
    try {
      const body = { ...form, amount, type };
      if (initial) await api(`/api/transactions/${initial.id}`, "PUT", body);
      else await api("/api/transactions", "POST", body);
      await reload();
      toast(initial ? "Transação atualizada." : "Transação adicionada.");
      onClose();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title={initial ? "Editar transação" : "Nova transação"} onClose={onClose}>
      <form onSubmit={submit}>
        <FormError message={error} />
        <div className="field">
          <span className="label">Tipo</span>
          <div className="segmented">
            <button type="button" aria-pressed={type === "out"} onClick={() => { setType("out"); setForm((f) => ({ ...f, category: "" })); }}>
              Saída
            </button>
            <button type="button" aria-pressed={type === "in"} onClick={() => { setType("in"); setForm((f) => ({ ...f, category: "" })); }}>
              Entrada
            </button>
          </div>
        </div>
        <div className="field">
          <label htmlFor="tx-desc">Descrição</label>
          <input id="tx-desc" className="input" required maxLength={120} placeholder={type === "out" ? "Ex.: Supermercado" : "Ex.: Salário"} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} autoFocus />
        </div>
        <div className="row">
          <div className="field">
            <label htmlFor="tx-amount">Valor (R$)</label>
            <MoneyInput id="tx-amount" value={form.amount} onChange={(v) => setForm({ ...form, amount: v })} />
          </div>
          <div className="field">
            <label htmlFor="tx-date">Data</label>
            <input id="tx-date" type="date" className="input" required value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="tx-cat">Categoria</label>
          <select id="tx-cat" className="input" required value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
            <option value="">Escolha...</option>
            {categories.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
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
