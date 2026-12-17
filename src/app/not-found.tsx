import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export default function NotFound() {
  return (
    <>
      <SiteHeader />
      <main className="container">
        <div className="prose" style={{ textAlign: "center" }}>
          <h1>Página não encontrada</h1>
          <p className="muted">O endereço pode estar errado ou a página foi removida.</p>
          <Link href="/" className="btn btn-primary">
            Voltar para o início
          </Link>
        </div>
      </main>
      <SiteFooter />
    </>
  );
}
