"use client";

import { useState } from "react";
import { Icon } from "@/components/Icon";
import { useStore } from "@/components/app/store";
import { FormError, Loading, Modal, PageHead } from "@/components/app/ui";
import { api } from "@/lib/api-client";
import { dateBR } from "@/lib/format";

export default function Conta() {
  const { data, user, reload, toast } = useStore();
  const [name, setName] = useState<string | null>(null);
  const [nameBusy, setNameBusy] = useState(false);
  const [nameError, setNameError] = useState("");
  const [pw, setPw] = useState({ currentPassword: "", newPassword: "", confirm: "" });
  const [pwBusy, setPwBusy] = useState(false);
  const [pwError, setPwError] = useState("");
  const [soon, setSoon] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);

  if (!data) return <Loading />;
  const currentName = name ?? user.name;

  async function saveName(e: React.FormEvent) {
    e.preventDefault();
    setNameError("");
    setNameBusy(true);
    try {
      await api("/api/account", "PATCH", { name: currentName });
      await reload();
      toast("Nome atualizado.");
      setName(null);
    } catch (err) {
      setNameError((err as Error).message);
    } finally {
      setNameBusy(false);
    }
  }

  async function savePassword(e: React.FormEvent) {
    e.preventDefault();
    setPwError("");
    if (pw.newPassword !== pw.confirm) return setPwError("As senhas novas não são iguais.");
    setPwBusy(true);
    try {
      await api("/api/account/password", "POST", { currentPassword: pw.currentPassword || undefined, newPassword: pw.newPassword });
      await reload();
      toast(user.hasPassword ? "Senha alterada." : "Senha criada.");
      setPw({ currentPassword: "", newPassword: "", confirm: "" });
    } catch (err) {
      setPwError((err as Error).message);
    } finally {
      setPwBusy(false);
    }
  }

  const limits = data.limits;

  return (
    <>
      <PageHead title="Minha conta" />
      <div className="settings-grid">
        <div className="card">
          <div className="card-title">
            <h2>Perfil</h2>
          </div>
          <form onSubmit={saveName}>
            <FormError message={nameError} />
            <div className="field">
              <label htmlFor="acc-email">E-mail</label>
              <input id="acc-email" className="input" value={user.email} disabled />
            </div>
            <div className="field">
              <label htmlFor="acc-name">Nome</label>
              <input id="acc-name" className="input" required maxLength={80} value={currentName} onChange={(e) => setName(e.target.value)} />
            </div>
            <p className="small muted">
              Conta criada em {dateBR(user.createdAt)}
              {user.hasGoogle && " · vinculada ao Google"}
            </p>
            <button className="btn btn-primary" disabled={nameBusy || currentName === user.name}>
              {nameBusy ? "Salvando..." : "Salvar nome"}
            </button>
          </form>
        </div>

        <div className="card" id="plano">
          <div className="card-title">
            <h2>Plano</h2>
            <span className={`badge ${user.plan === "pro" ? "badge-pro" : ""}`}>{user.plan === "pro" ? "Pro" : "Grátis"}</span>
          </div>
          {user.plan === "pro" ? (
            <p>Você está no plano Pro: orçamentos e metas sem limite. Obrigado!</p>
          ) : (
            <>
              <p>
                Você está no plano <strong>Grátis</strong>: transações ilimitadas, {data.budgets.length} de {limits.budgets} orçamentos e{" "}
                {data.goals.length} de {limits.goals} metas em uso.
              </p>
              <p className="muted">O plano Pro libera orçamentos e metas sem limite.</p>
              {soon ? (
                <div className="alert alert-info">A assinatura on-line estará disponível em breve. Avisaremos você por e-mail!</div>
              ) : (
                <button className="btn btn-primary" onClick={() => setSoon(true)}>
                  <Icon name="star" size={16} /> Assinar o Pro
                </button>
              )}
            </>
          )}
        </div>

        <div className="card">
          <div className="card-title">
            <h2>{user.hasPassword ? "Trocar senha" : "Criar senha"}</h2>
          </div>
          {!user.hasPassword && <p className="small muted">Sua conta usa o login do Google. Crie uma senha se quiser entrar também com e-mail e senha.</p>}
          <form onSubmit={savePassword}>
            <FormError message={pwError} />
            {user.hasPassword && (
              <div className="field">
                <label htmlFor="pw-current">Senha atual</label>
                <input id="pw-current" type="password" className="input" autoComplete="current-password" required value={pw.currentPassword} onChange={(e) => setPw({ ...pw, currentPassword: e.target.value })} />
              </div>
            )}
            <div className="row">
              <div className="field">
                <label htmlFor="pw-new">Nova senha</label>
                <input id="pw-new" type="password" className="input" autoComplete="new-password" required minLength={8} maxLength={200} value={pw.newPassword} onChange={(e) => setPw({ ...pw, newPassword: e.target.value })} />
              </div>
              <div className="field">
                <label htmlFor="pw-confirm">Repita a nova senha</label>
                <input id="pw-confirm" type="password" className="input" autoComplete="new-password" required minLength={8} maxLength={200} value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} />
              </div>
            </div>
            <p className="small muted">Por segurança, você será desconectado dos outros aparelhos.</p>
            <button className="btn btn-primary" disabled={pwBusy}>
              {pwBusy ? "Salvando..." : "Salvar senha"}
            </button>
          </form>
        </div>

        <div className="card">
          <div className="card-title">
            <h2>Seus dados</h2>
          </div>
          <p className="muted">Baixe um arquivo (JSON) com todos os seus dados: conta, transações, orçamentos e metas.</p>
          <a className="btn" href="/api/account/export" download>
            <Icon name="download" size={16} /> Exportar meus dados
          </a>
        </div>

        <div className="card danger-zone">
          <div className="card-title">
            <h2>Excluir conta</h2>
          </div>
          <p className="muted">Apaga definitivamente sua conta e todos os dados. Não é possível desfazer.</p>
          <button className="btn btn-danger" onClick={() => setDeleteOpen(true)}>
            <Icon name="trash" size={16} /> Excluir minha conta
          </button>
        </div>
      </div>

      {deleteOpen && <DeleteModal hasPassword={user.hasPassword} onClose={() => setDeleteOpen(false)} />}
    </>
  );
}

function DeleteModal({ hasPassword, onClose }: { hasPassword: boolean; onClose: () => void }) {
  const [confirm, setConfirm] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await api("/api/account", "DELETE", { confirm, password: password || undefined });
      window.location.href = "/?conta=excluida";
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }

  return (
    <Modal title="Excluir conta" onClose={onClose}>
      <form onSubmit={submit}>
        <FormError message={error} />
        <p>
          Todos os seus dados (transações, orçamentos e metas) serão apagados <strong>para sempre</strong>. Se quiser, exporte seus dados antes.
        </p>
        {hasPassword && (
          <div className="field">
            <label htmlFor="del-pw">Sua senha</label>
            <input id="del-pw" type="password" className="input" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
        )}
        <div className="field">
          <label htmlFor="del-confirm">Digite EXCLUIR para confirmar</label>
          <input id="del-confirm" className="input" autoComplete="off" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
        </div>
        <div className="modal-actions">
          <button type="button" className="btn" onClick={onClose}>
            Cancelar
          </button>
          <button className="btn btn-danger" disabled={busy || confirm !== "EXCLUIR"}>
            {busy ? "Excluindo..." : "Excluir para sempre"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
