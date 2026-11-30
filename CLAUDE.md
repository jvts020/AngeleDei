# AngeleDei

Site católico sobre os Santos Anjos: histórias dos santos com seus anjos da guarda, catequeses, os nove coros, orações e festas litúrgicas. Objetivo: difundir a doutrina católica sobre os anjos, em comunhão com o Magistério (CIC §328–336).

## Stack
- Next.js (App Router, TypeScript, `src/`), Tailwind CSS
- Supabase (Postgres + Auth + Storage), região São Paulo, plano free
- Hospedagem: Vercel (deploy automático pela branch `main`)
- Desenvolvimento no Windows, VS Code

## Regras de arquitetura
- Páginas públicas são Server Components com geração estática/ISR (SEO e preview no WhatsApp são prioridade). Toda página pública exporta `generateMetadata` com title, description e Open Graph.
- Client Components só onde há interação (formulários, menu mobile, admin).
- Páginas públicas: `src/lib/supabase/public.ts` (sem cookies) dentro de `"use cache"` com `cacheLife`; nunca chamar `cookies()` nelas.
- Admin e rotas autenticadas: `src/lib/supabase/server.ts` (com cookies). Browser: `src/lib/supabase/client.ts`. Nunca expor a service role key no client.
- Proxy (`src/proxy.ts`) só roda em `/admin` e `/login`.
- Projeto usa Next 16 com `cacheComponents: true`.
- Segurança via RLS no Postgres: leitura pública apenas de `status = 'publicado'`; escrita só para `perfis.papel in ('admin','editor')`.
- Migrations SQL versionadas em `supabase/migrations/`. Nunca alterar schema só pelo painel.
- Conteúdo longo (histórias, catequeses) em Markdown no campo `corpo_md`.
- Rotas: `/`, `/historias`, `/historias/[slug]`, `/catequese`, `/catequese/[slug]`, `/coros`, `/oracoes`, `/calendario`, `/sobre`, `/admin/*`.

## Identidade visual (do mockup aprovado)
- Referência visual: docs/mockup/*.dc.html — seguir estrutura, textos e espaçamentos; placeholders [..] viram conteúdo do banco.
- Cores: noite `#0f1a33`, noite-escuro `#0b1427`, dourado `#c9a24a`, dourado-claro `#d9bb6e`, dourado-texto `#8a6a1f`, marfim `#f7f3ea`, areia `#ece4d2`, borda `#e4dccb`, texto `#1c2233`, texto-suave `#4a5168`.
- Fontes: Cormorant Garamond (títulos, citações, corpo das histórias) e Inter (UI e texto corrido), via `next/font/google`.
- Botões em pílula (`rounded-full`), cards com `rounded-xl` e borda fina, imagens de destaque com topo em arco.
- Sem emojis. Ícones em SVG de traço.
- Mobile first: no celular, barra de atalhos fixa embaixo (Início, Histórias, Catequese, Orações).
- Acessibilidade: contraste AA, alvos de toque com no mínimo 44px, `aria-label` em botões só com ícone.

## Conteúdo
- Português do Brasil.
- Fatos sobre santos precisam ter fonte (campo `fontes`). Nunca inventar citações.
- Imagens: apenas arte sacra de domínio público ou com licença.

## Forma de trabalhar
- Passos pequenos: uma funcionalidade por vez, rodar `npm run build` sem erros antes de considerar pronto.
- Não instalar dependências novas sem justificar.
- Commits pequenos e descritivos em português.
