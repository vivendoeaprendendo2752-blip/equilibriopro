import type { Metadata } from "next";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Política de Privacidade" };

function Fill({ children }: { children: React.ReactNode }) {
  return <span className="fill">[{children}]</span>;
}

export default function Privacidade() {
  return (
    <>
      <SiteHeader />
      <main className="container">
        <article className="prose">
          <div className="alert alert-info">
            <strong>Rascunho.</strong> Os trechos destacados em amarelo precisam ser preenchidos. Recomendamos que um
            advogado revise este texto antes do lançamento.
          </div>
          <h1>Política de Privacidade</h1>
          <p className="muted">Última atualização: <Fill>data</Fill></p>

          <h2>1. Controlador dos dados</h2>
          <p>
            <Fill>razão social</Fill>, CNPJ <Fill>CNPJ</Fill>, com sede em <Fill>endereço completo</Fill>, é a controladora
            dos dados pessoais tratados no equilíbriopro.
          </p>
          <p>
            <strong>Encarregado de dados (DPO):</strong> <Fill>nome do encarregado</Fill>, e-mail{" "}
            <Fill>e-mail do encarregado</Fill>.
          </p>

          <h2>2. Quais dados coletamos</h2>
          <ul>
            <li>
              <strong>Cadastro:</strong> nome, e-mail e senha (guardada apenas de forma criptografada, impossível de ler).
            </li>
            <li>
              <strong>Login com Google (opcional):</strong> nome, e-mail e um identificador da sua conta Google.
            </li>
            <li>
              <strong>Dados financeiros que você registra:</strong> transações, orçamentos e metas.
            </li>
            <li>
              <strong>Dados técnicos:</strong> cookie de sessão (para manter você conectado), endereço IP e registros de
              acesso, por segurança.
            </li>
          </ul>

          <h2>3. Para que usamos</h2>
          <ul>
            <li>Prestar o serviço e mostrar seus relatórios (execução de contrato).</li>
            <li>Manter a segurança, evitar fraudes e tentativas de invasão (legítimo interesse).</li>
            <li>Enviar e-mails essenciais, como a recuperação de senha.</li>
            <li>Cumprir obrigações legais.</li>
          </ul>
          <p>
            <strong>Não vendemos seus dados</strong> e não os usamos para publicidade.
          </p>

          <h2>4. Com quem compartilhamos</h2>
          <p>Apenas com fornecedores necessários para o funcionamento do serviço, que seguem padrões de segurança:</p>
          <ul>
            <li>Supabase: banco de dados (servidores na região de São Paulo).</li>
            <li>Cloudflare: hospedagem e entrega do site.</li>
            <li>Resend: envio de e-mails (se ativado).</li>
            <li>Google: apenas se você escolher entrar com o Google.</li>
          </ul>

          <h2>5. Cookies</h2>
          <p>
            Usamos somente cookies essenciais: o de sessão, que mantém você conectado por até 30 dias, e um cookie
            temporário durante o login com Google. A preferência de tema (claro/escuro) fica salva no seu navegador. Não
            usamos cookies de rastreamento ou publicidade.
          </p>

          <h2>6. Por quanto tempo guardamos</h2>
          <p>
            Enquanto sua conta existir. Ao excluir a conta, os dados são apagados imediatamente do banco de dados. Cópias de
            segurança podem levar até <Fill>prazo, ex.: 30 dias</Fill> para serem eliminadas.
          </p>

          <h2>7. Seus direitos (LGPD)</h2>
          <p>Você pode, a qualquer momento:</p>
          <ul>
            <li>Acessar e corrigir seus dados (em &quot;Minha conta&quot;).</li>
            <li>Baixar todos os seus dados em arquivo (portabilidade).</li>
            <li>Excluir sua conta e todos os dados.</li>
            <li>Pedir informações sobre o tratamento ou revogar consentimentos.</li>
          </ul>
          <p>
            Para outros pedidos, escreva para <Fill>e-mail do encarregado</Fill>. Você também pode procurar a Autoridade
            Nacional de Proteção de Dados (ANPD).
          </p>

          <h2>8. Segurança</h2>
          <p>
            Usamos conexão criptografada (HTTPS), senhas com criptografia forte, cookies protegidos e controle de acesso para
            que cada pessoa veja apenas os próprios dados. Nenhum sistema é 100% invulnerável; em caso de incidente
            relevante, avisaremos você e a ANPD.
          </p>

          <h2>9. Alterações</h2>
          <p>Esta política pode ser atualizada. Mudanças importantes serão avisadas no site ou por e-mail.</p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
