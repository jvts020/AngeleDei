import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/public";
import { COLUNAS_IMAGEM, type Imagem } from "./imagens";

export type HistoriaResumo = {
  id: number;
  slug: string;
  titulo: string;
  resumo: string | null;
  /** historias.capa_id → imagens */
  capa: Imagem | null;
  /** santos.retrato_id → imagens */
  santo: { nome: string; retrato: Imagem | null } | null;
};

/** Imagem do card: capa da história → retrato do santo → nenhuma. */
export function imagemDoCard(h: HistoriaResumo): Imagem | null {
  return h.capa ?? h.santo?.retrato ?? null;
}

/** Histórias publicadas mais recentes, com a capa, o santo e o retrato dele. */
export async function historiasDestaque(limite = 4): Promise<HistoriaResumo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("historias", "santos", "imagens");

  const { data, error } = await createClient()
    .from("historias")
    .select(
      `id, slug, titulo, resumo, capa:imagens(${COLUNAS_IMAGEM}), santo:santos(nome, retrato:imagens(${COLUNAS_IMAGEM}))`,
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
