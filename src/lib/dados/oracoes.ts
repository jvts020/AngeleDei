import { cacheLife, cacheTag } from "next/cache";
import { ehVersaoLatim, type CategoriaOracao } from "@/lib/oracoes-regras";
import { createClient } from "@/lib/supabase/public";
import { hojeSaoPaulo, numeroDoDia } from "./tempo";

export type Oracao = {
  id: number;
  slug: string;
  titulo: string;
  texto: string;
  origem: string | null;
  categoria: CategoriaOracao | null;
  /** Slug da mesma oração em outra língua. */
  par_slug: string | null;
};

const COLUNAS = "id, slug, titulo, texto, origem, categoria, par_slug";

/** Todas as orações publicadas, na ordem do campo `ordem`. */
export async function oracoesPublicadas(): Promise<Oracao[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("oracoes");

  const { data, error } = await createClient()
    .from("oracoes")
    .select(COLUNAS)
    .eq("status", "publicado")
    .order("ordem", { ascending: true, nullsFirst: false })
    .order("id")
    .returns<Oracao[]>();
  if (error) {
    console.error("oracoesPublicadas:", error.message);
    return [];
  }
  return data ?? [];
}

/**
 * Oração do dia: alterna entre as orações publicadas em português (sem as
 * versões em latim de um par), na ordem do campo `ordem`, uma por dia. Revalida a cada hora, então a troca acontece até
 * ~1h depois da meia-noite. Retorna null se não houver oração publicada.
 */
export async function oracaoDoDia(): Promise<Oracao | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("oracoes");

  const todas = await oracoesPublicadas();
  const oracoes = todas.filter((o) => !ehVersaoLatim(o, todas));
  if (oracoes.length === 0) return null;
  return oracoes[numeroDoDia(hojeSaoPaulo()) % oracoes.length];
}

/** Oração publicada pelo slug (página /oracoes/[slug]); null se não houver. */
export async function oracaoPorSlug(slug: string): Promise<Oracao | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("oracoes");

  const { data, error } = await createClient()
    .from("oracoes")
    .select(COLUNAS)
    .eq("status", "publicado")
    .eq("slug", slug)
    .maybeSingle<Oracao>();
  if (error) console.error("oracaoPorSlug:", error.message);
  return data ?? null;
}
