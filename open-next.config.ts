import { defineCloudflareConfig } from "@opennextjs/cloudflare";

// Configuração padrão: sem cache incremental em R2 (o site é dinâmico e não precisa dele).
export default defineCloudflareConfig({});
