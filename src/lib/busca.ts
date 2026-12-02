// Busca nas listagens (histórias, lições, orações). O servidor grava em cada
// item um data-busca com o texto já normalizado; o componente <Busca> só
// compara. Sem "use client": usado nos dois lados.

/** Minúsculas, sem acentos e com espaços simples ("São Miguel" → "sao miguel"). */
export function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

/** Atributos do item pesquisável a partir dos textos dele (nulos ignorados). */
export function itemBusca(...partes: (string | null | undefined)[]) {
  return {
    "data-busca": normalizar(partes.filter(Boolean).join(" ")),
  } as const;
}

/** Atributos de um grupo (seção) que some quando nenhum item dele aparece. */
export const GRUPO_BUSCA = { "data-busca-grupo": "" } as const;

/** Atributos de algo que some enquanto há busca (contagem, destaque). */
export const OCULTAR_NA_BUSCA = { "data-busca-ocultar": "" } as const;

/** Todas as palavras da consulta aparecem no texto (em qualquer ordem). */
export function combina(textoNormalizado: string, consulta: string): boolean {
  const palavras = normalizar(consulta).split(" ").filter(Boolean);
  return palavras.every((p) => textoNormalizado.includes(p));
}
