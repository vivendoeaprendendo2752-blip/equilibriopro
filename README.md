# equilíbriopro

Site de **controle financeiro pessoal**, em português do Brasil.

- Registre **entradas e saídas**, com categoria e data, e use busca e filtros.
- Crie **orçamentos por categoria** e veja quanto já gastou no mês.
- Acompanhe **metas de economia** (valor alvo, prazo, histórico de depósitos).
- Veja **relatórios** por categoria e mês a mês.
- **Planos:** Grátis (até 3 orçamentos e 2 metas) e Pro (sem limite). Ainda não há cobrança: o plano é trocado à mão (veja "Trocar o plano de alguém").
- **LGPD:** a pessoa pode exportar todos os dados e excluir a conta.

Tecnologia: Next.js + TypeScript, banco de dados no **Supabase** e hospedagem na **Cloudflare Workers** (via OpenNext).

---

## Rodar no computador

Precisa do [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
npm install
cp .env.example .env.local     # depois abra o .env.local e preencha
npm run dev
```

Abra http://localhost:3000. No `.env.local`, preencha pelo menos `SUPABASE_URL`, `SUPABASE_SECRET_KEY` e `APP_URL=http://localhost:3000`.

Comandos úteis:

| Comando | Para que serve |
| --- | --- |
| `npm run dev` | Abre o site no computador, para testar |
| `npm run typecheck` | Procura erros no código |
| `npm run preview` | Monta e testa a versão da Cloudflare no computador |
| `npm run set-plan -- email pro` | Muda o plano de alguém para Pro (ou `free`) |

---

## Colocar no ar (Supabase + Cloudflare)

### 1. Supabase (banco de dados)

> O projeto **equilibriopro** já existe e o banco já está pronto. Veja [`supabase/PROJETO.md`](supabase/PROJETO.md).
> Faça o passo 1.2 só se estiver criando um projeto novo.

1. Entre em https://supabase.com e abra o projeto **equilibriopro**.
2. Vá em **SQL Editor → New query**, cole todo o conteúdo do arquivo [`supabase/schema.sql`](supabase/schema.sql) e clique em **Run**. Pode rodar mais de uma vez sem problema.
3. Vá em **Project Settings → Data API** (ou **API**) e copie a **Project URL**, que fica assim: `https://xxxx.supabase.co`.
4. Vá em **Project Settings → API Keys** e copie a **Secret key** (começa com `sb_secret_`).
   - **Não** use a "publishable key".
   - **Nunca** coloque a Secret key no GitHub nem mande para ninguém.

### 2. Cloudflare (hospedagem)

1. Entre em https://dash.cloudflare.com.
2. Vá em **Workers & Pages → Create → Import a repository** e escolha o repositório **equilibriopro** no GitHub.
3. Configure:
   - **Project name:** `equilibriopro`
   - **Build command:** `npx opennextjs-cloudflare build`
   - **Deploy command:** `npx opennextjs-cloudflare deploy`
4. Em **Variables and Secrets** (no próprio formulário ou depois em **Settings → Variables and Secrets**), adicione:

   | Nome | Tipo | Valor |
   | --- | --- | --- |
   | `SUPABASE_URL` | Text | a Project URL do passo 1.3 |
   | `SUPABASE_SECRET_KEY` | **Secret** | a Secret key do passo 1.4 |
   | `APP_URL` | Text | o endereço do site, sem barra no final (ex.: `https://equilibriopro.SEU-USUARIO.workers.dev`) |
   | `RESEND_API_KEY` | Secret | *(opcional)* chave da [Resend](https://resend.com), para enviar o e-mail de "esqueci minha senha" |
   | `EMAIL_FROM` | Text | *(opcional)* remetente, ex.: `equilibriopro <nao-responda@seudominio.com.br>` |
   | `GOOGLE_CLIENT_ID` | Text | *(opcional)* para ativar "Entrar com Google" |
   | `GOOGLE_CLIENT_SECRET` | Secret | *(opcional)* para ativar "Entrar com Google" |

   Coloque as variáveis também em **Build → Variables** se a Cloudflare pedir. Depois de mudar uma variável, faça um novo deploy (**Deployments → Retry deployment**).

5. Clique em **Deploy** e espere terminar.
6. **Confira:** abra `https://SEU-SITE/api/status`. Deve aparecer `"database":"ok"`.
   Se aparecer outra mensagem, ela explica o problema (variável faltando, chave errada, tabelas não criadas etc.).

### 3. Opcional: e-mail de recuperação de senha

Sem `RESEND_API_KEY` e `EMAIL_FROM`, o site funciona, mas o link de "esqueci minha senha" só aparece no log da Cloudflare (**Workers → equilibriopro → Logs**). Para enviar e-mails de verdade, crie uma conta na Resend, verifique seu domínio e cadastre as duas variáveis.

### 4. Opcional: login com Google

1. Em https://console.cloud.google.com → **APIs e serviços → Credenciais → Criar credenciais → ID do cliente OAuth** (tipo "Aplicativo da Web").
2. Em **URIs de redirecionamento autorizados**, coloque `{APP_URL}/api/auth/google/callback` (ex.: `https://equilibriopro.SEU-USUARIO.workers.dev/api/auth/google/callback`).
3. Cadastre `GOOGLE_CLIENT_ID` e `GOOGLE_CLIENT_SECRET` na Cloudflare. O botão "Entrar com Google" aparece sozinho.

---

## Trocar o plano de alguém

Ainda não há pagamento on-line. Para colocar alguém no Pro, use uma das opções:

- **No computador:** `npm run set-plan -- email@exemplo.com pro` (ou `free` para voltar ao Grátis). Precisa do `.env.local` preenchido.
- **No Supabase:** **Table Editor → users**, encontre a pessoa e mude a coluna `plan` para `pro` ou `free`.

---

## Segurança (resumo)

- As senhas são guardadas com **scrypt**, uma criptografia que não dá para reverter.
- A sessão fica em um cookie protegido (`httpOnly`, `Secure`, `SameSite=Lax`, 30 dias). No banco fica só um código derivado dele (sha256), nunca o cookie em si.
- O link de recuperação de senha vale por 1 hora e só pode ser usado uma vez.
- Cada pessoa só acessa os próprios dados: o servidor sempre filtra pelo usuário logado.
- O banco tem RLS ligado e nenhuma política: só o servidor, com a Secret key, acessa os dados.
- O site bloqueia pedidos de alteração vindos de outros sites e limita tentativas de login, cadastro e recuperação de senha.
- O site envia cabeçalhos de segurança (CSP, X-Frame-Options, Referrer-Policy etc.).
- **Nunca** coloque chaves ou senhas no GitHub. Elas ficam só na Cloudflare e no seu `.env.local`, que o Git ignora.

## Páginas legais

`/termos` e `/privacidade` são **rascunhos**. Os trechos destacados em amarelo (razão social, CNPJ, contato, encarregado de dados da LGPD etc.) precisam ser preenchidos. Peça para um advogado revisar antes de lançar.

## Estrutura do código

```
src/app/            páginas e rotas da API (/api/...)
src/app/app/        painel (só para quem está logado)
src/components/     partes visuais reutilizáveis
src/lib/            regras do servidor: banco, login, validação, diagnóstico
supabase/           estrutura do banco (schema.sql) e dados do projeto
scripts/            script para trocar o plano de um usuário
```
