"use client";

import Link from "next/link";
import { useState } from "react";
import { api } from "@/lib/api-client";

function useSubmit() {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  async function run(fn: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      setError((err as Error).message);
      setBusy(false);
    }
  }
  return { error, busy, run, setBusy };
}

export function SignupForm() {
  const { error, busy, run } = useSubmit();
  const [form, setForm] = useState({ name: "", email: "", password: "", acceptTerms: false });

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await api("/api/auth/signup", "POST", form);
          window.location.href = "/app";
        });
      }}
    >
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="field">
        <label htmlFor="name">Nome</label>
        <input id="name" className="input" autoComplete="name" required maxLength={80} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
      </div>
      <div className="field">
        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" className="input" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div className="field">
        <label htmlFor="password">Senha</label>
        <input id="password" type="password" className="input" autoComplete="new-password" required minLength={8} maxLength={200} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
        <span className="small muted">Pelo menos 8 caracteres.</span>
      </div>
      <label className="checkbox">
        <input type="checkbox" checked={form.acceptTerms} onChange={(e) => setForm({ ...form, acceptTerms: e.target.checked })} required />
        <span>
          Li e aceito os <Link href="/termos" target="_blank">Termos de Uso</Link> e a{" "}
          <Link href="/privacidade" target="_blank">Política de Privacidade</Link>.
        </span>
      </label>
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? "Criando conta..." : "Criar conta grátis"}
      </button>
    </form>
  );
}

export function LoginForm() {
  const { error, busy, run } = useSubmit();
  const [form, setForm] = useState({ email: "", password: "" });
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          await api("/api/auth/login", "POST", form);
          window.location.href = "/app";
        });
      }}
    >
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="field">
        <label htmlFor="email">E-mail</label>
        <input id="email" type="email" className="input" autoComplete="email" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
      </div>
      <div className="field">
        <label htmlFor="password" style={{ display: "flex", justifyContent: "space-between" }}>
          Senha <Link href="/esqueci-senha" className="small" style={{ fontWeight: 500 }}>Esqueci minha senha</Link>
        </label>
        <input id="password" type="password" className="input" autoComplete="current-password" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
      </div>
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? "Entrando..." : "Entrar"}
      </button>
    </form>
  );
}

export function ForgotForm() {
  const { error, busy, run, setBusy } = useSubmit();
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  if (message) return <div className="alert alert-success" role="status">{message}</div>;
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          const res = await api<{ message: string }>("/api/auth/forgot", "POST", { email });
          setMessage(res.message);
          setBusy(false);
        });
      }}
    >
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="field">
        <label htmlFor="email">E-mail da conta</label>
        <input id="email" type="email" className="input" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
      </div>
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? "Enviando..." : "Enviar link"}
      </button>
    </form>
  );
}

export function ResetForm({ token }: { token: string }) {
  const { error, busy, run } = useSubmit();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  if (!token) {
    return (
      <div className="alert alert-error">
        Link incompleto. <Link href="/esqueci-senha">Peça um novo link</Link>.
      </div>
    );
  }
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        run(async () => {
          if (password !== confirm) throw new Error("As senhas não são iguais.");
          await api("/api/auth/reset", "POST", { token, password });
          window.location.href = "/app";
        });
      }}
    >
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="field">
        <label htmlFor="password">Nova senha</label>
        <input id="password" type="password" className="input" autoComplete="new-password" required minLength={8} maxLength={200} value={password} onChange={(e) => setPassword(e.target.value)} />
      </div>
      <div className="field">
        <label htmlFor="confirm">Repita a nova senha</label>
        <input id="confirm" type="password" className="input" autoComplete="new-password" required minLength={8} maxLength={200} value={confirm} onChange={(e) => setConfirm(e.target.value)} />
      </div>
      <button className="btn btn-primary btn-block" disabled={busy}>
        {busy ? "Salvando..." : "Salvar nova senha"}
      </button>
    </form>
  );
}
