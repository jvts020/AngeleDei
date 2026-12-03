import { cacheLife, cacheTag } from "next/cache";
import type { CategoriaPergunta } from "@/lib/perguntas-regras";
import { createClient } from "@/lib/supabase/public";

export type Pergunta = {
  id: number;
  slug: string;
  pergunta: string;
  resposta_md: string;
  categoria: CategoriaPergunta;
  ordem: number;
  criado_em: string;
  atualizado_em: string;
};

const COLUNAS =
  "id, slug, pergunta, resposta_md, categoria, ordem, criado_em, atualizado_em";

/** Perguntas publicadas, na ordem do campo `ordem`. */
export async function perguntasPublicadas(): Promise<Pergunta[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("perguntas");

  const { data, error } = await createClient()
    .from("perguntas")
    .select(COLUNAS)
    .eq("status", "publicado")
    .order("ordem")
    .order("id")
    .returns<Pergunta[]>();
  if (error) {
    console.error("perguntasPublicadas:", error.message);
    return [];
  }
  return data ?? [];
}

/** Pergunta publicada pelo slug; null se não existir ou for rascunho. */
export async function perguntaPorSlug(slug: string): Promise<Pergunta | null> {
  const todas = await perguntasPublicadas();
  return todas.find((p) => p.slug === slug) ?? null;
}
