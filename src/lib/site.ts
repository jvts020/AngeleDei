// URL pública do site (sitemap, robots, canonical, Open Graph).
// Em produção, defina NEXT_PUBLIC_SITE_URL na Vercel (ex.: https://angeledei.com.br).

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export function urlAbsoluta(caminho: string): string {
  return `${SITE_URL}${caminho.startsWith("/") ? caminho : `/${caminho}`}`;
}

/**
 * Imagem padrão de compartilhamento (src/app/opengraph-image.tsx). Toda
 * página que define `openGraph` precisa incluí-la: no Next, o openGraph da
 * página substitui o herdado por inteiro (a imagem do arquivo se perderia).
 */
export const OG_PADRAO = [
  {
    url: "/opengraph-image",
    width: 1200,
    height: 630,
    alt: "AngeleDei · Os Santos Anjos na fé católica",
  },
];
