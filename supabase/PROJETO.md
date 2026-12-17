# Projeto Supabase do equilibriopro

| Item | Valor |
| --- | --- |
| Nome do projeto | equilibriopro |
| Região | sa-east-1 (São Paulo) |
| Project URL (`SUPABASE_URL`) | https://dtvtnsldfsxudfudaftp.supabase.co |
| Estrutura do banco | [`schema.sql`](./schema.sql) (já aplicada) |

## Sobre as chaves

- O site usa **somente a Secret key** (começa com `sb_secret_`), e só no servidor.
- Ela fica cadastrada como **Secret** na Cloudflare (variável `SUPABASE_SECRET_KEY`)
  e, no computador, no arquivo `.env.local`.
- **A Secret key nunca vai para o GitHub.** Se ela vazar, gere outra em
  Supabase → Project Settings → API Keys e troque na Cloudflare.
- A chave "publishable" (`sb_publishable_...`) **não** serve para este site.
