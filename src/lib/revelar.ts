import type { CSSProperties } from "react";

// Atributos para elementos que aparecem ao rolar (ver RevelarAoRolar e as
// regras .revelar-ativo em globals.css). Sem "use client": pode ser usado em
// Server Components.

/** Escalonamento: cada passo atrasa 90ms (máx. 8 passos). */
export function atraso(passo: number): CSSProperties {
  return { "--i": Math.min(passo, 8) } as CSSProperties;
}

/** Sobe 24px e aparece. */
export const REVELAR = { "data-revelar": "" } as const;

/** Fio decorativo que se desenha do centro para fora (scaleX). */
export const REVELAR_LINHA = { "data-revelar": "linha" } as const;
