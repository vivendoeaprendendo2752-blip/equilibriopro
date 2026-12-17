import Link from "next/link";
import { Icon } from "@/components/Icon";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

const features = [
  { icon: "list", title: "Entradas e saídas", text: "Registre cada movimentação em segundos, com categoria e data. Busque e filtre quando precisar." },
  { icon: "wallet", title: "Orçamentos por categoria", text: "Defina quanto quer gastar em cada área e veja, com uma barra simples, quanto já usou no mês." },
  { icon: "target", title: "Metas de economia", text: "Reserva de emergência, viagem, carro novo: acompanhe quanto falta e registre cada depósito." },
  { icon: "chart", title: "Relatórios claros", text: "Veja para onde vai o seu dinheiro, por categoria e mês a mês, sem planilhas complicadas." },
  { icon: "lock", title: "Seus dados protegidos", text: "Senhas criptografadas, conexão segura e cada pessoa vê apenas os próprios dados." },
  { icon: "download", title: "Seus dados são seus", text: "Exporte tudo quando quiser e exclua a conta com um clique, como manda a LGPD." },
];

const faqs = [
  {
    q: "O equilíbriopro é gratuito?",
    a: "Sim. O plano Grátis não tem prazo para acabar e inclui transações ilimitadas, até 3 orçamentos e 2 metas. O plano Pro libera orçamentos e metas sem limite.",
  },
  {
    q: "Preciso conectar minha conta do banco?",
    a: "Não. Você registra as movimentações que quiser, do jeito que preferir. Nenhum acesso ao seu banco é pedido.",
  },
  {
    q: "Meus dados ficam seguros?",
    a: "Sim. As senhas são guardadas com criptografia forte (nunca em texto puro), a conexão é sempre segura (HTTPS) e cada conta só acessa os próprios dados.",
  },
  {
    q: "Funciona no celular?",
    a: "Sim. O site se adapta à tela do celular, tablet ou computador. Basta abrir no navegador.",
  },
  {
    q: "Posso levar meus dados embora ou apagar minha conta?",
    a: "Pode. Em Minha conta você baixa todos os seus dados em um arquivo e também pode excluir a conta, o que apaga tudo definitivamente.",
  },
  {
    q: "Como assino o plano Pro?",
    a: "A assinatura on-line estará disponível em breve. Enquanto isso, todas as funções principais já estão no plano Grátis.",
  },
];

export default function Home() {
  return (
    <>
      <SiteHeader />
      <main>
        <section className="hero">
          <div className="container hero-grid">
            <div>
              <span className="badge badge-pro">Controle financeiro pessoal</span>
              <h1 style={{ marginTop: 16 }}>Seu dinheiro em equilíbrio, sem complicação.</h1>
              <p className="lead">
                Saiba quanto entra, quanto sai e para onde vai cada real. Crie orçamentos, acompanhe metas e tome decisões
                com tranquilidade.
              </p>
              <div className="hero-actions">
                <Link href="/criar-conta" className="btn btn-primary btn-lg">
                  Começar grátis
                </Link>
                <Link href="/#recursos" className="btn btn-lg">
                  Ver recursos
                </Link>
              </div>
              <p className="muted small">Sem cartão de crédito. Leva menos de um minuto.</p>
            </div>
            <div className="card preview" aria-label="Exemplo do painel">
              <div className="kpis">
                <div className="kpi">
                  <span>Saldo</span>
                  <strong>R$ 3.482,10</strong>
                </div>
                <div className="kpi">
                  <span>Entradas</span>
                  <strong className="in">R$ 5.200,00</strong>
                </div>
                <div className="kpi">
                  <span>Saídas</span>
                  <strong className="out">R$ 1.717,90</strong>
                </div>
              </div>
              {[
                ["Moradia", 84, "R$ 1.450,00"],
                ["Alimentação", 56, "R$ 745,10"],
                ["Transporte", 22, "R$ 260,00"],
                ["Lazer", 12, "R$ 148,50"],
              ].map(([name, pct, value]) => (
                <div className="cat-row" key={name as string}>
                  <span>{name}</span>
                  <div className="progress">
                    <div style={{ width: `${pct}%` }} />
                  </div>
                  <span className="small muted">{value}</span>
                </div>
              ))}
              <div style={{ marginTop: 14 }} className="list-item">
                <span style={{ display: "flex", gap: 10, alignItems: "center" }}>
                  <span className="goal-icon">
                    <Icon name="shield" />
                  </span>
                  <span>
                    <strong>Reserva de emergência</strong>
                    <br />
                    <span className="small muted">R$ 4.200 de R$ 15.000</span>
                  </span>
                </span>
                <span className="badge badge-pro">28%</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-alt" id="recursos">
          <div className="container">
            <h2 className="title">Tudo o que você precisa, nada que atrapalhe</h2>
            <p className="subtitle">Ferramentas simples para entender e organizar sua vida financeira.</p>
            <div className="features">
              {features.map((f) => (
                <div className="card feature" key={f.title}>
                  <span className="feature-icon">
                    <Icon name={f.icon} size={20} />
                  </span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section" id="precos">
          <div className="container">
            <h2 className="title">Preços simples</h2>
            <p className="subtitle">Comece grátis. Mude para o Pro quando quiser mais.</p>
            <div className="pricing">
              <div className="card price-card">
                <h3>Grátis</h3>
                <div className="price">
                  R$ 0 <small>/ para sempre</small>
                </div>
                <p className="muted">Para começar a organizar as finanças.</p>
                <ul className="checklist">
                  {["Transações ilimitadas", "Até 3 orçamentos", "Até 2 metas", "Relatórios por categoria e mês", "Exportação dos dados"].map(
                    (item) => (
                      <li key={item}>
                        <Icon name="check" /> {item}
                      </li>
                    ),
                  )}
                </ul>
                <Link href="/criar-conta" className="btn btn-block">
                  Criar conta grátis
                </Link>
              </div>
              <div className="card price-card featured">
                <h3>
                  Pro <span className="badge badge-pro">Recomendado</span>
                </h3>
                <div className="price">
                  Em breve <small>/ preço a definir</small>
                </div>
                <p className="muted">Para quem quer controle completo.</p>
                <ul className="checklist">
                  {["Tudo do plano Grátis", "Orçamentos ilimitados", "Metas ilimitadas", "Suporte prioritário"].map((item) => (
                    <li key={item}>
                      <Icon name="check" /> {item}
                    </li>
                  ))}
                </ul>
                <Link href="/criar-conta" className="btn btn-primary btn-block">
                  Começar agora
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="section section-alt" id="perguntas">
          <div className="container">
            <h2 className="title">Perguntas frequentes</h2>
            <p className="subtitle">Ficou alguma dúvida? Talvez a resposta esteja aqui.</p>
            <div className="faq">
              {faqs.map((f) => (
                <details key={f.q}>
                  <summary>{f.q}</summary>
                  <p>{f.a}</p>
                </details>
              ))}
            </div>
          </div>
        </section>

        <section className="section cta">
          <div className="container">
            <h2 className="title">Comece hoje a cuidar melhor do seu dinheiro</h2>
            <p className="subtitle">Crie sua conta grátis e veja suas finanças com clareza em poucos minutos.</p>
            <Link href="/criar-conta" className="btn btn-primary btn-lg">
              Criar conta grátis
            </Link>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
