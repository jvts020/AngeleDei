import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/public";
import { COLUNAS_IMAGEM, type Imagem } from "./imagens";

export type Coro = {
  id: number;
  hierarquia: number;
  nome: string;
  descricao_md: string | null;
  /** Conteúdo estruturado (migration 20261201160000). */
  significado: string | null;
  missao: string | null;
  /** Citações bíblicas separadas por ";". */
  referencias: string | null;
  frase: string | null;
  imagem: Imagem | null;
};

export type Hierarquia = { numero: number; coros: Coro[] };

/** Os nove coros agrupados por hierarquia (1 a 3), na ordem do id. */
export async function corosPorHierarquia(): Promise<Hierarquia[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("coros", "imagens");

  const { data, error } = await createClient()
    .from("coros")
    .select(
      `id, hierarquia, nome, descricao_md, significado, missao, referencias, frase, imagem:imagens(${COLUNAS_IMAGEM})`,
    )
    .order("id")
    .returns<Coro[]>();

  if (error) {
    console.error("corosPorHierarquia:", error.message);
    return [];
  }

  const grupos = new Map<number, Coro[]>();
  for (const coro of data ?? []) {
    grupos.set(coro.hierarquia, [...(grupos.get(coro.hierarquia) ?? []), coro]);
  }
  return [...grupos.entries()]
    .sort(([a], [b]) => a - b)
    .map(([numero, coros]) => ({ numero, coros }));
}
