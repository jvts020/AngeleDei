import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/public";
import { COLUNAS_IMAGEM, type Imagem } from "./imagens";

export type HistoriaResumo = {
  id: number;
  slug: string;
  titulo: string;
  resumo: string | null;
  santo: { nome: string; retrato: Imagem | null } | null;
};

/** Histórias publicadas mais recentes, com o santo e o retrato dele. */
export async function historiasDestaque(limite = 4): Promise<HistoriaResumo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("historias", "santos", "imagens");

  const { data, error } = await createClient()
    .from("historias")
    .select(
      `id, slug, titulo, resumo, santo:santos(nome, retrato:imagens(${COLUNAS_IMAGEM}))`,
    )
    .eq("status", "publicado")
    .order("publicado_em", { ascending: false, nullsFirst: false })
    .limit(limite)
    .returns<HistoriaResumo[]>();

  if (error) {
    console.error("historiasDestaque:", error.message);
    return [];
  }
  return data ?? [];
}
