import { slugify } from "./slug";

// Textos das hierarquias (mockup aprovado, Catequese.dc.html) e âncoras dos
// coros. Compartilhados entre a home, a lição "Os nove coros" e /coros.

export const HIERARQUIAS: Record<
  number,
  { titulo: string; sub: string; curta: string }
> = {
  1: {
    titulo: "Primeira hierarquia",
    sub: "Contemplam a Deus face a face",
    curta: "Contemplam a Deus",
  },
  2: {
    titulo: "Segunda hierarquia",
    sub: "Governam a ordem da criação",
    curta: "Governam a criação",
  },
  3: {
    titulo: "Terceira hierarquia",
    sub: "Servem diretamente os homens",
    curta: "Servem povos e pessoas",
  },
};

export function infoHierarquia(numero: number) {
  return (
    HIERARQUIAS[numero] ?? {
      titulo: `Hierarquia ${numero}`,
      sub: "",
      curta: "",
    }
  );
}

/** Âncora do coro em /coros: "Dominações" → "dominacoes". */
export function ancoraCoro(nome: string): string {
  return slugify(nome);
}

/** "Ef 1,21; Cl 1,16" → ["Ef 1,21", "Cl 1,16"]. */
export function separarReferencias(texto: string | null): string[] {
  return (texto ?? "")
    .split(";")
    .map((r) => r.trim())
    .filter(Boolean);
}
