import type { Metadata } from "next";
import Link from "next/link";
import { SiteFooter, SiteHeader } from "@/components/SiteChrome";

export const metadata: Metadata = { title: "Termos de Uso" };

function Fill({ children }: { children: React.ReactNode }) {
  return <span className="fill">[{children}]</span>;
}

export default function Termos() {
  return (
    <>
      <SiteHeader />
      <main className="container">
        <article className="prose">
          <div className="alert alert-info">
            <strong>Rascunho.</strong> Os trechos destacados em amarelo precisam ser preenchidos. Recomendamos que um
            advogado revise este texto antes do lançamento.
          </div>
          <h1>Termos de Uso</h1>
          <p className="muted">Última atualização: <Fill>data</Fill></p>

          <h2>1. Quem somos</h2>
          <p>
            O equilíbriopro é um serviço on-line de controle financeiro pessoal oferecido por <Fill>razão social</Fill>,
            inscrita no CNPJ sob o nº <Fill>CNPJ</Fill>, com sede em <Fill>endereço completo</Fill> (&quot;nós&quot;).
            Contato: <Fill>e-mail de contato</Fill>.
          </p>

          <h2>2. Aceite</h2>
          <p>
            Ao criar uma conta, você declara que leu e concorda com estes Termos e com a{" "}
            <Link href="/privacidade">Política de Privacidade</Link>. Se não concordar, não utilize o serviço. É preciso ter
            pelo menos 18 anos ou autorização de um responsável legal.
          </p>

          <h2>3. O serviço</h2>
          <p>
            O equilíbriopro permite registrar entradas e saídas, definir orçamentos, acompanhar metas e gerar relatórios. As
            informações são inseridas por você. O serviço <strong>não</strong> é uma instituição financeira, não movimenta
            dinheiro e não oferece recomendação de investimentos.
          </p>

          <h2>4. Planos</h2>
          <ul>
            <li>
              <strong>Grátis:</strong> transações ilimitadas, até 3 orçamentos e até 2 metas.
            </li>
            <li>
              <strong>Pro:</strong> orçamentos e metas sem limite. Preço, forma de cobrança, renovação e cancelamento serão
              informados antes da contratação: <Fill>condições do plano Pro</Fill>.
            </li>
          </ul>
          <p>Podemos alterar os planos mediante aviso prévio, respeitando o período já pago.</p>

          <h2>5. Sua conta</h2>
          <ul>
            <li>Você é responsável por manter sua senha em segredo e pelas atividades feitas na sua conta.</li>
            <li>As informações de cadastro devem ser verdadeiras.</li>
            <li>Avise-nos imediatamente em caso de uso não autorizado.</li>
          </ul>

          <h2>6. Uso permitido</h2>
          <p>
            É proibido usar o serviço para fins ilegais, tentar acessar dados de outras pessoas, sobrecarregar ou atacar o
            sistema, ou fazer engenharia reversa. Podemos suspender contas que violem estas regras.
          </p>

          <h2>7. Seus dados</h2>
          <p>
            Os dados que você registra pertencem a você. Você pode exportá-los ou excluir sua conta a qualquer momento em
            &quot;Minha conta&quot;. O tratamento de dados pessoais segue a{" "}
            <Link href="/privacidade">Política de Privacidade</Link> e a Lei Geral de Proteção de Dados (Lei 13.709/2018).
          </p>

          <h2>8. Disponibilidade e responsabilidade</h2>
          <p>
            Nos esforçamos para manter o serviço disponível e seguro, mas ele pode passar por interrupções para manutenção ou
            por motivos fora do nosso controle. As decisões financeiras tomadas com base nas informações do serviço são de
            sua responsabilidade. <Fill>limitações de responsabilidade revisadas pelo jurídico</Fill>
          </p>

          <h2>9. Encerramento</h2>
          <p>
            Você pode excluir sua conta quando quiser. Podemos encerrar o serviço mediante aviso prévio de pelo menos{" "}
            <Fill>prazo, ex.: 30 dias</Fill>, permitindo a exportação dos dados.
          </p>

          <h2>10. Alterações</h2>
          <p>
            Podemos atualizar estes Termos. Mudanças importantes serão avisadas no site ou por e-mail. O uso contínuo após o
            aviso significa concordância com a nova versão.
          </p>

          <h2>11. Lei e foro</h2>
          <p>
            Estes Termos seguem as leis do Brasil. Fica eleito o foro da comarca de <Fill>cidade/UF</Fill>, sem prejuízo do
            direito do consumidor de propor ações no foro do seu domicílio.
          </p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}
