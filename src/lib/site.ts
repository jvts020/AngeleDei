// URL pública do site (sitemap, robots, canonical, Open Graph).
// Em produção, defina NEXT_PUBLIC_SITE_URL na Vercel (ex.: https://angeledei.com.br).

export const SITE_URL = (
  process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
).replace(/\/+$/, "");

export function urlAbsoluta(caminho: string): string {
  return `${SITE_URL}${caminho.startsWith("/") ? caminho : `/${caminho}`}`;
}
