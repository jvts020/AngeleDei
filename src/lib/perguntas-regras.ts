// Regras de /perguntas compartilhadas por site, admin e Server Actions.

export const CATEGORIAS_PERGUNTA = [
  "anjo-da-guarda",
  "natureza",
  "anjos-e-nos",
] as const;
export type CategoriaPergunta = (typeof CATEGORIAS_PERGUNTA)[number];

/** Título da seção em /perguntas (e no select do admin). */
export const SECAO_PERGUNTA: Record<CategoriaPergunta, string> = {
  "anjo-da-guarda": "O anjo da guarda",
  natureza: "A natureza dos anjos",
  "anjos-e-nos": "Os anjos e nós",
};

export function ehCategoriaPergunta(v: unknown): v is CategoriaPergunta {
  return (
    typeof v === "string" &&
    (CATEGORIAS_PERGUNTA as readonly string[]).includes(v)
  );
}

/** Markdown → texto corrido (FAQPage, description, busca). */
export function markdownParaTexto(md: string): string {
  return md
    .replace(/\r\n/g, "\n")
    .replace(/!\[[^\]]*\]\([^)]*\)/g, "") // imagens
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1") // links → texto
    .replace(/^#{1,6}\s+/gm, "") // títulos
    .replace(/^\s*[-*+]\s+/gm, "") // itens de lista
    .replace(/^\s*>\s?/gm, "") // citações
    .replace(/(\*\*|__)(.+?)\1/g, "$2") // negrito
    .replace(/(\*|_)(.+?)\1/g, "$2") // itálico
    .replace(/`([^`]+)`/g, "$1")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** Primeiro parágrafo da resposta, sem Markdown, com até `max` caracteres. */
export function descricaoResposta(md: string, max = 160): string {
  const primeiro =
    markdownParaTexto(md)
      .split(/\n\s*\n/)
      .find((p) => p.trim()) ?? "";
  const texto = primeiro.replace(/\s+/g, " ").trim();
  if (texto.length <= max) return texto;
  const corte = texto.slice(0, max - 1);
  return `${corte.slice(0, corte.lastIndexOf(" ")).replace(/[\s,;:—–-]+$/, "")}…`;
}
