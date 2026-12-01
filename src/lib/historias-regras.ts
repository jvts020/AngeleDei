// Regras de histórias compartilhadas entre o editor (cliente) e as Server
// Actions (servidor).

export const RESUMO_MAX = 220;
export const PALAVRAS_MIN_PUBLICAR = 150;
export const PALAVRAS_POR_MINUTO = 200;

export type Status = "rascunho" | "publicado";

/** Conta palavras do Markdown, ignorando a marcação mais comum. */
export function contarPalavras(markdown: string): number {
  const texto = markdown
    .replace(/```[\s\S]*?```/g, " ")
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
    .replace(/[#>*_`~|-]/g, " ");
  return texto.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p)).length;
}

export function tempoDeLeitura(markdown: string): number {
  return Math.max(
    1,
    Math.round(contarPalavras(markdown) / PALAVRAS_POR_MINUTO),
  );
}

/** O que falta para publicar (lista vazia = pode publicar). */
export function pendenciasParaPublicar(h: {
  titulo: string;
  resumo: string;
  corpo_md: string;
  fontes: string;
}): string[] {
  const falta: string[] = [];
  if (!h.titulo.trim()) falta.push("título");
  if (!h.resumo.trim()) falta.push("resumo");
  const palavras = contarPalavras(h.corpo_md);
  if (palavras < PALAVRAS_MIN_PUBLICAR) {
    falta.push(
      `corpo com pelo menos ${PALAVRAS_MIN_PUBLICAR} palavras (tem ${palavras})`,
    );
  }
  if (!h.fontes.trim()) falta.push("fontes");
  return falta;
}
