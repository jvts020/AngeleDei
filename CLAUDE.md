# AngeleDei

Site católico sobre os Santos Anjos: histórias dos santos com seus anjos da guarda, catequeses, os nove coros, orações e festas litúrgicas. Objetivo: difundir a doutrina católica sobre os anjos, em comunhão com o Magistério (CIC §328–336).

## Stack
- Next.js (App Router, TypeScript, `src/`), Tailwind CSS
- Tailwind v4 via @tailwindcss/postcss (postcss.config.mjs); não usar loader turbopack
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
- Rotas: `/`, `/historias`, `/historias/[slug]`, `/catequese`, `/catequese/[slug]`, `/coros`, `/oracoes`, `/oracoes/[slug]`, `/calendario`, `/perguntas`, `/perguntas/[slug]`, `/quaresma-de-sao-miguel`, `/privacidade`, `/offline` (app sem internet), `/admin/*`.

## Identidade visual (do mockup aprovado)
- Referência visual: docs/mockup/*.dc.html — seguir estrutura, textos e espaçamentos; placeholders [..] viram conteúdo do banco.
- Temas: escuro (padrão) e claro, via `next-themes` com `data-theme` no `<html>` (sem seguir o sistema). Alternância pelo `ThemeToggle` no header. Variante Tailwind `dark:` segue `[data-theme=dark]`.
- **Componentes usam apenas tokens semânticos (classes como `bg-fundo`, `text-titulo`), nunca hex.** Os valores ficam só em `src/app/globals.css`.

  | Token | Claro | Escuro | Uso |
  |---|---|---|---|
  | `fundo` | `#fbf9f4` | `#0b1427` | fundo da página, header |
  | `fundo-hero` | `#f7f3ea` | `#0f1a33` | hero |
  | `superficie` | `#ffffff` | `#131f3a` | cards, barra inferior |
  | `superficie-alt` | `#f3ede0` | `#121f3d` | placeholders de imagem, arco do hero |
  | `titulo` | `#0f1a33` | `#f7f3ea` | títulos, logo |
  | `texto` | `#1c2233` | `#e8ebf2` | texto corrido |
  | `texto-suave` | `#4a5168` | `#c9cfdd` | subtítulos, itens inativos |
  | `destaque` | `#85651a` | `#d9bb6e` | eyebrows, links ativos, legendas |
  | `borda` | `#e4dccb` | `#2c3a5e` | bordas e divisórias |
  | `dourado` | `#c9a24a` | `#c9a24a` | fundo do botão primário, ícone do logo |
  | `sobre-dourado` | `#0f1a33` | `#0f1a33` | texto sobre `dourado` |

  Fixos nos dois temas (rodapé sempre escuro): `noite` `#0f1a33`, `noite-escuro` `#0b1427`, `rodape-titulo` `#f7f3ea`, `rodape-texto` `#aab2c7`.
  `destaque` claro foi escurecido de `#8a6a1f` para `#85651a` para passar AA (4,5:1) também sobre `superficie-alt`.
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
