// Regras do calendário compartilhadas entre site, admin e cliente.

export const TIPOS_FESTA = ["festa", "santo", "devocao"] as const;
export type TipoFesta = (typeof TIPOS_FESTA)[number];

export function ehTipoFesta(v: unknown): v is TipoFesta {
  return TIPOS_FESTA.includes(v as TipoFesta);
}

/** Rótulo de uma data (chip) e do filtro (plural). */
export const ROTULO_TIPO: Record<TipoFesta, { um: string; varios: string }> = {
  festa: { um: "Festa", varios: "Festas" },
  santo: { um: "Santo", varios: "Santos" },
  devocao: { um: "Devoção", varios: "Devoções" },
};

/** Link interno: começa com "/" e usa só caracteres de URL simples. */
export const LINK_INTERNO_RE = /^\/[a-z0-9/_#-]*$/;

/** Texto do botão conforme o destino do link. */
export function rotuloDoLink(link: string): string {
  if (link.startsWith("/historias/")) return "Ler a história";
  if (link.startsWith("/catequese/")) return "Ir para a lição";
  if (link.startsWith("/oracoes") || link.startsWith("/quaresma-de-sao-miguel"))
    return "Rezar agora";
  return "Saiba mais";
}
