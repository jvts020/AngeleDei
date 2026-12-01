import { cacheLife, cacheTag } from "next/cache";
import { createClient } from "@/lib/supabase/public";
import { COLUNAS_IMAGEM, type Imagem } from "./imagens";

export type CatequeseResumo = {
  id: number;
  ordem: number;
  slug: string;
  titulo: string;
  resumo: string | null;
};

/** Lições de catequese publicadas, na ordem do curso. */
export async function catequesesLista(): Promise<CatequeseResumo[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("catequeses");

  const { data, error } = await createClient()
    .from("catequeses")
    .select("id, ordem, slug, titulo, resumo")
    .eq("status", "publicado")
    .order("ordem")
    .returns<CatequeseResumo[]>();

  if (error) {
    console.error("catequesesLista:", error.message);
    return [];
  }
  return data ?? [];
}

// ---------------------------------------------------------------------------
// Página pública /catequese/[slug]

export type CatequeseCompleta = {
  id: number;
  ordem: number;
  slug: string;
  titulo: string;
  resumo: string | null;
  corpo_md: string;
  referencias_cic: string | null;
  criado_em: string;
  atualizado_em: string;
  /** Uma fonte por linha (coluna da migration 20261201120000). */
  fontes: string | null;
  capa: Imagem | null;
};

/** Lição publicada pelo slug (null se não existir ou for rascunho). */
export async function catequesePorSlug(
  slug: string,
): Promise<CatequeseCompleta | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("catequeses", "imagens");

  const colunas = `id, ordem, slug, titulo, resumo, corpo_md, referencias_cic, criado_em, atualizado_em, capa:imagens(${COLUNAS_IMAGEM})`;
  const buscar = (extra: string) =>
    createClient()
      .from("catequeses")
      .select(colunas + extra)
      .eq("slug", slug)
      .eq("status", "publicado")
      .maybeSingle<CatequeseCompleta>();

  let { data, error } = await buscar(", fontes");
  // Antes da migration da coluna "fontes" (erro 42703), busca sem ela.
  if (error?.code === "42703") {
    ({ data, error } = await buscar(""));
    if (data) data = { ...data, fontes: null };
  }
  if (error) {
    console.error("catequesePorSlug:", error.message);
    return null;
  }
  return data;
}

/** Slug e data de atualização das lições publicadas (sitemap). */
export async function mapaDasCatequeses(): Promise<
  { slug: string; atualizado_em: string }[]
> {
  "use cache";
  cacheLife("hours");
  cacheTag("catequeses");

  const { data, error } = await createClient()
    .from("catequeses")
    .select("slug, atualizado_em")
    .eq("status", "publicado")
    .order("ordem");
  if (error) {
    console.error("mapaDasCatequeses:", error.message);
    return [];
  }
  return data ?? [];
}
