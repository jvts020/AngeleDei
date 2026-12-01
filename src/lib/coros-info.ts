import { slugify } from "./slug";

// Textos das hierarquias (mockup aprovado, Catequese.dc.html) e âncoras dos
// coros. Compartilhados entre a home, a lição "Os nove coros" e /coros.

export const HIERARQUIAS: Record<number, { titulo: string; sub: string }> = {
  1: { titulo: "Primeira hierarquia", sub: "Contemplam a Deus face a face" },
  2: { titulo: "Segunda hierarquia", sub: "Governam a ordem da criação" },
  3: { titulo: "Terceira hierarquia", sub: "Servem diretamente os homens" },
};

export function infoHierarquia(numero: number) {
  return HIERARQUIAS[numero] ?? { titulo: `Hierarquia ${numero}`, sub: "" };
}

/** Âncora do coro em /coros: "Dominações" → "dominacoes". */
export function ancoraCoro(nome: string): string {
  return slugify(nome);
}
