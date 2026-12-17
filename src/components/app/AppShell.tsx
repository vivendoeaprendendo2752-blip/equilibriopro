"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Icon } from "@/components/Icon";
import { Logo } from "@/components/Logo";
import { ThemeToggle } from "@/components/ThemeToggle";
import { api } from "@/lib/api-client";
import type { PublicUser } from "@/lib/types";
import { DataProvider, useStore } from "./store";

const NAV = [
  { href: "/app", label: "Visão geral", short: "Início", icon: "dashboard" },
  { href: "/app/transacoes", label: "Transações", short: "Transações", icon: "list" },
  { href: "/app/orcamentos", label: "Orçamentos", short: "Orçamentos", icon: "wallet" },
  { href: "/app/metas", label: "Metas", short: "Metas", icon: "target" },
  { href: "/app/relatorios", label: "Relatórios", short: "Relatórios", icon: "chart" },
  { href: "/app/conta", label: "Minha conta", short: "Conta", icon: "user" },
];

async function logout() {
  try {
    await api("/api/auth/logout", "POST");
  } finally {
    window.location.href = "/";
  }
}

export function AppShell({ user, children }: { user: PublicUser; children: React.ReactNode }) {
  return (
    <DataProvider user={user}>
      <Shell>{children}</Shell>
    </DataProvider>
  );
}

function Shell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { user, error, data } = useStore();
  const isActive = (href: string) => (href === "/app" ? pathname === "/app" : pathname.startsWith(href));

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <Logo href="/app" />
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={`nav-link ${isActive(item.href) ? "active" : ""}`}>
            <Icon name={item.icon} /> {item.label}
          </Link>
        ))}
        <div className="sidebar-bottom">
          <div className="plan-box">
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <strong style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{user.name || user.email}</strong>
              <span className={`badge ${user.plan === "pro" ? "badge-pro" : ""}`}>{user.plan === "pro" ? "Pro" : "Grátis"}</span>
            </div>
            {user.plan === "free" && (
              <Link href="/app/conta#plano" className="small">
                Conhecer o plano Pro
              </Link>
            )}
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <ThemeToggle />
            <button className="btn btn-ghost btn-sm" onClick={logout}>
              <Icon name="logout" size={16} /> Sair
            </button>
          </div>
        </div>
      </aside>

      <div style={{ minWidth: 0 }}>
        <div className="mobile-bar">
          <Logo href="/app" />
          <div style={{ display: "flex", gap: 4 }}>
            <ThemeToggle />
            <button className="icon-btn" onClick={logout} aria-label="Sair">
              <Icon name="logout" />
            </button>
          </div>
        </div>
        <main className="app-main">
          {error && !data ? (
            <div className="alert alert-error">
              {error}{" "}
              <button className="btn btn-sm" onClick={() => window.location.reload()}>
                Tentar de novo
              </button>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      <nav className="bottom-nav" aria-label="Navegação do painel">
        {NAV.map((item) => (
          <Link key={item.href} href={item.href} className={isActive(item.href) ? "active" : ""}>
            <Icon name={item.icon} size={20} />
            {item.short}
          </Link>
        ))}
      </nav>
    </div>
  );
}
