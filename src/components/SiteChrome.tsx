import Link from "next/link";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function SiteHeader({ loggedIn = false }: { loggedIn?: boolean }) {
  return (
    <header className="site-header">
      <div className="container">
        <Logo />
        <nav className="site-nav" aria-label="Principal">
          <Link className="link" href="/#recursos">
            Recursos
          </Link>
          <Link className="link" href="/#precos">
            Preços
          </Link>
          <Link className="link" href="/#perguntas">
            Perguntas
          </Link>
          <ThemeToggle />
          {loggedIn ? (
            <Link className="btn btn-primary" href="/app">
              Abrir painel
            </Link>
          ) : (
            <>
              <Link className="btn btn-ghost" href="/entrar">
                Entrar
              </Link>
              <Link className="btn btn-primary" href="/criar-conta">
                Criar conta
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}

export function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="container">
        <span>© {new Date().getFullYear()} equilíbriopro</span>
        <nav aria-label="Rodapé">
          <Link href="/termos">Termos de Uso</Link>
          <Link href="/privacidade">Política de Privacidade</Link>
          <Link href="/entrar">Entrar</Link>
        </nav>
      </div>
    </footer>
  );
}
