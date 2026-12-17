import Link from "next/link";
import { Icon } from "@/components/Icon";
import { HeroIllustration } from "@/components/Illustrations";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

const features = [
  { icon: "list", color: "c-teal", title: "Entradas e saídas", text: "Registre cada movimentação em segundos, com categoria e data. Busque e filtre quando precisar." },
  { icon: "wallet", color: "c-sun", title: "Orçamentos por categoria", text: "Defina quanto quer gastar em cada área e veja, com uma barra simples, quanto já usou no mês." },
  { icon: "target", color: "c-coral", title: "Metas de economia", text: "Reserva de emergência, viagem, carro novo: acompanhe quanto falta e registre cada depósito." },
  { icon: "chart", color: "c-violet", title: "Relatórios claros", text: "Veja para onde vai o seu dinheiro, por categoria e mês a mês, sem planilhas complicadas." },
  { icon: "lock", color: "c-green", title: "Seus dados protegidos", text: "Senhas criptografadas, conexão segura e cada pessoa vê apenas os próprios dados." },
  { icon: "download", color: "c-teal", title: "Seus dados são seus", text: "Exporte tudo quando quiser e exclua a conta com um clique, como manda a LGPD." },
];

const steps = [
  { color: "c-teal", title: "Crie sua conta", text: "Leva menos de um minuto e não pede cartão de crédito." },
  { color: "c-sun", title: "Anote o que entra e sai", text: "Salário, mercado, contas... cada lançamento com sua categoria." },
  { color: "c-coral", title: "Veja tudo com clareza", text: "Orçamentos, metas e relatórios mostram o caminho para o equilíbrio." },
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
              <span className="badge badge-sun">
                <Icon name="sparkle" size={14} /> Controle financeiro pessoal
              </span>
              <h1 style={{ marginTop: 16 }}>
                Seu dinheiro em <span className="hl">equilíbrio</span>, sem complicação.
              </h1>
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
              <div className="hero-points">
                <span>
                  <Icon name="check" size={16} /> Sem cartão de crédito
                </span>
                <span>
                  <Icon name="check" size={16} /> Pronto em 1 minuto
                </span>
                <span>
                  <Icon name="check" size={16} /> Celular e computador
                </span>
              </div>
            </div>
            <div className="hero-art">
              <HeroIllustration />
            </div>
          </div>
        </section>

        <section className="section section-alt" id="recursos">
          <div className="container">
            <span className="eyebrow">Recursos</span>
            <h2 className="title">Tudo o que você precisa, nada que atrapalhe</h2>
            <p className="subtitle">Ferramentas simples para entender e organizar sua vida financeira.</p>
            <div className="features">
              {features.map((f) => (
                <div className="card feature" key={f.title}>
                  <span className={`tile feature-icon ${f.color}`}>
                    <Icon name={f.icon} size={22} />
                  </span>
                  <h3>{f.title}</h3>
                  <p>{f.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section">
          <div className="container">
            <span className="eyebrow">Como funciona</span>
            <h2 className="title">Três passos para respirar aliviado</h2>
            <p className="subtitle">Sem planilhas, sem termos difíceis. Só o que importa.</p>
            <div className="steps">
              {steps.map((s, i) => (
                <div className="card step" key={s.title}>
                  <span className={`step-num ${s.color}`}>{i + 1}</span>
                  <h3>{s.title}</h3>
                  <p>{s.text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="section section-alt" id="precos">
          <div className="container">
            <span className="eyebrow">Preços</span>
            <h2 className="title">Preços simples</h2>
            <p className="subtitle">Comece grátis. Mude para o Pro quando quiser mais.</p>
            <div className="pricing">
              <div className="card price-card">
                <span className="tile c-sun" style={{ marginBottom: 10 }}>
                  <Icon name="wallet" size={22} />
                </span>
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
                <span className="tile c-teal" style={{ marginBottom: 10 }}>
                  <Icon name="star" size={22} />
                </span>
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

        <section className="section" id="perguntas">
          <div className="container">
            <span className="eyebrow">Dúvidas</span>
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

        <section className="section" style={{ paddingTop: 0 }}>
          <div className="container">
            <div className="cta-band">
              <span className="blob" style={{ width: 220, height: 220, left: -60, top: -80, background: "rgba(255,255,255,.12)" }} />
              <span className="blob" style={{ width: 140, height: 140, right: -30, bottom: -40, background: "rgba(255,201,60,.35)" }} />
              <h2>Comece hoje a cuidar melhor do seu dinheiro</h2>
              <p>Crie sua conta grátis e veja suas finanças com clareza em poucos minutos.</p>
              <Link href="/criar-conta" className="btn btn-lg">
                Criar conta grátis
              </Link>
            </div>
          </div>
        </section>
      </main>
      <SiteFooter />
    </>
  );
}
