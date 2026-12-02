// Regras das orações compartilhadas entre site e admin (sem "server-only").

export const CATEGORIAS_ORACAO = [
  "anjo-da-guarda",
  "arcanjos",
  "coros",
  "nacoes",
  "igreja",
] as const;
export type CategoriaOracao = (typeof CATEGORIAS_ORACAO)[number];

export function ehCategoriaOracao(v: unknown): v is CategoriaOracao {
  return CATEGORIAS_ORACAO.includes(v as CategoriaOracao);
}

/**
 * Por categoria (na ordem das seções de /oracoes): título da seção, rótulo
 * curto (eyebrow, admin) e a página relacionada (lição ou história).
 */
export const INFO_CATEGORIA: Record<
  CategoriaOracao,
  { secao: string; rotulo: string; relacionado: string }
> = {
  "anjo-da-guarda": {
    secao: "Ao anjo da guarda",
    rotulo: "Anjo da guarda",
    relacionado: "/catequese/o-anjo-da-guarda",
  },
  arcanjos: {
    secao: "Aos arcanjos",
    rotulo: "Arcanjos",
    relacionado: "/catequese/os-tres-arcanjos",
  },
  coros: {
    secao: "Aos coros dos anjos",
    rotulo: "Coros dos anjos",
    relacionado: "/catequese/os-nove-coros",
  },
  nacoes: {
    secao: "Aos anjos das nações",
    rotulo: "Anjos das nações",
    relacionado: "/historias/o-anjo-da-paz",
  },
  igreja: {
    secao: "Orações da Igreja com os anjos",
    rotulo: "Orações da Igreja",
    relacionado: "/catequese/os-tres-arcanjos",
  },
};

type ComPar = { slug: string; titulo: string; par_slug: string | null };

// Versões em latim conhecidas pelo slug (além das que têm "latim" no título).
const SLUGS_LATIM = new Set(["sanctus", "angele-dei", "angelus-latim"]);

/** É a versão em latim de uma oração (título com "latim" ou slug conhecido)? */
export function ehLatim(o: { slug: string; titulo: string }): boolean {
  return /latim/i.test(o.titulo) || SLUGS_LATIM.has(o.slug);
}

/**
 * Versão em latim de um par: é o par_slug de outra oração da lista e tem
 * "latim" no título ou um slug latino conhecido. Não ganha cartão próprio no
 * índice (o cartão em português leva o selo "também em latim"), não entra
 * em "Outras orações" nem na rotação da oração do dia.
 */
export function ehVersaoLatim(o: ComPar, todas: ComPar[]): boolean {
  return ehLatim(o) && todas.some((x) => x.par_slug === o.slug);
}

/** Rótulo do link para o par: "Rezar em latim" ou "Rezar em português". */
export function rotuloDoPar(par: { slug: string; titulo: string }): string {
  return ehLatim(par) ? "Rezar em latim" : "Rezar em português";
}

/** Primeira linha não vazia do texto (prévia dos cartões e description). */
export function primeiraLinha(texto: string): string {
  return (
    texto
      .split(/\r?\n/)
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
