// Regras das orações compartilhadas entre site e admin (sem "server-only").

export const CATEGORIAS_ORACAO = [
  "anjo-da-guarda",
  "arcanjos",
  "coros",
] as const;
export type CategoriaOracao = (typeof CATEGORIAS_ORACAO)[number];

export function ehCategoriaOracao(v: unknown): v is CategoriaOracao {
  return CATEGORIAS_ORACAO.includes(v as CategoriaOracao);
}

/**
 * Por categoria (na ordem das seções de /oracoes): título da seção, rótulo
 * curto (eyebrow, admin) e a lição da catequese ligada a ela.
 */
export const INFO_CATEGORIA: Record<
  CategoriaOracao,
  { secao: string; rotulo: string; licao: string }
> = {
  "anjo-da-guarda": {
    secao: "Ao anjo da guarda",
    rotulo: "Anjo da guarda",
    licao: "o-anjo-da-guarda",
  },
  arcanjos: {
    secao: "Aos arcanjos",
    rotulo: "Arcanjos",
    licao: "os-tres-arcanjos",
  },
  coros: {
    secao: "Aos coros dos anjos",
    rotulo: "Coros dos anjos",
    licao: "os-nove-coros",
  },
};

/** Mesma oração em outra língua: link mútuo na página de cada uma. */
export const OUTRA_LINGUA: Record<string, { slug: string; rotulo: string }> = {
  "santo-anjo-do-senhor": { slug: "angele-dei", rotulo: "Rezar em latim" },
  "angele-dei": { slug: "santo-anjo-do-senhor", rotulo: "Rezar em português" },
};

/** Primeira linha não vazia do texto (prévia dos cartões e description). */
export function primeiraLinha(texto: string): string {
  return (
    texto
      .split("\n")
      .find((l) => l.trim())
      ?.trim() ?? ""
  );
}

/** Description da página: primeira linha, cortada em ~160 caracteres. */
export function descricaoOracao(texto: string, max = 160): string {
  const linha = primeiraLinha(texto);
  if (linha.length <= max) return linha;
  const corte = linha.slice(0, max - 1);
  return `${corte.slice(0, corte.lastIndexOf(" ")).replace(/[\s,;:.]+$/, "")}…`;
}
