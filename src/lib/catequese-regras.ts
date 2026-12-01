import { contarPalavras, PALAVRAS_MIN_PUBLICAR } from "./historias-regras";

// Regras de catequese compartilhadas entre o editor (cliente) e as Server
// Actions (servidor). Contagem de palavras igual à das histórias.

export const RESUMO_MAX_CATEQUESE = 220;
export const ORDEM_MAX = 999;
export const SLUG_NOVE_COROS = "os-nove-coros";

/** O que falta para publicar (lista vazia = pode publicar). */
export function pendenciasCatequese(c: {
  titulo: string;
  resumo: string;
  corpo_md: string;
}): string[] {
  const falta: string[] = [];
  if (!c.titulo.trim()) falta.push("título");
  if (!c.resumo.trim()) falta.push("resumo");
  const palavras = contarPalavras(c.corpo_md);
  if (palavras < PALAVRAS_MIN_PUBLICAR) {
    falta.push(
      `corpo com pelo menos ${PALAVRAS_MIN_PUBLICAR} palavras (tem ${palavras})`,
    );
  }
  return falta;
}
