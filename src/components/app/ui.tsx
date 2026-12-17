"use client";

import Link from "next/link";
import { useEffect } from "react";
import { Icon } from "@/components/Icon";
import { EmptyIllustration } from "@/components/Illustrations";

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h2>{title}</h2>
          <button className="icon-btn" onClick={onClose} aria-label="Fechar">
            <Icon name="close" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function PageHead({ title, children }: { title: string; children?: React.ReactNode }) {
  return (
    <div className="page-head">
      <h1>{title}</h1>
      {children && <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>{children}</div>}
    </div>
  );
}

export function Loading() {
  return <div className="loading">Carregando...</div>;
}

export function Empty({ icon, title, text, children }: { icon: string; title: string; text: string; children?: React.ReactNode }) {
  return (
    <div className="empty">
      <EmptyIllustration variant={(["list", "wallet", "target", "chart", "sparkle"].includes(icon) ? icon : "list") as "list"} />
      <h3 style={{ color: "var(--text)" }}>{title}</h3>
      <p>{text}</p>
      {children}
    </div>
  );
}

export function UpgradeBanner({ text }: { text: string }) {
  return (
    <div className="upgrade">
      <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
        <Icon name="star" />
        <span>{text}</span>
      </span>
      <Link href="/app/conta#plano" className="btn btn-primary btn-sm">
        Conhecer o Pro
      </Link>
    </div>
  );
}

/** plain: só mostra a proporção, sem cores de alerta (usado em comparações entre categorias). */
export function Progress({ value, max, plain = false }: { value: number; max: number; plain?: boolean }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0;
  const state = plain ? "" : max > 0 && value > max ? "over" : pct >= 80 ? "warn" : "";
  return (
    <div className={`progress ${state}`} role="progressbar" aria-valuenow={Math.round(pct)} aria-valuemin={0} aria-valuemax={100}>
      <div style={{ width: `${pct}%` }} />
    </div>
  );
}

export function FormError({ message }: { message: string }) {
  if (!message) return null;
  return (
    <div className="alert alert-error" role="alert">
      {message}
    </div>
  );
}

/** Campo de valor em reais: aceita "1.234,56" ou "1234.56". */
export function MoneyInput({ id, value, onChange, autoFocus }: { id: string; value: string; onChange: (v: string) => void; autoFocus?: boolean }) {
  return (
    <input
      id={id}
      className="input"
      inputMode="decimal"
      placeholder="0,00"
      required
      autoFocus={autoFocus}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/[^\d.,-]/g, ""))}
    />
  );
}
