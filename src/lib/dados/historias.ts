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

// ---------------------------------------------------------------------------
// Página pública /historias/[slug]

export type HistoriaCompleta = {
  id: number;
  slug: string;
  titulo: string;
  resumo: string | null;
  corpo_md: string;
  fontes: string | null;
  tempo_leitura: number | null;
  publicado_em: string | null;
  atualizado_em: string;
  capa: Imagem | null;
  santo: {
    nome: string;
    slug: string;
    nascimento: string | null;
    morte: string | null;
    canonizacao: string | null;
    festa: string | null;
    retrato: Imagem | null;
  } | null;
  tags: { nome: string; slug: string }[];
};

/** História publicada pelo slug (null se não existir ou for rascunho). */
export async function historiaPorSlug(
  slug: string,
): Promise<HistoriaCompleta | null> {
  "use cache";
  cacheLife("hours");
  cacheTag("historias", "santos", "imagens");

  const { data, error } = await createClient()
    .from("historias")
    .select(
      `id, slug, titulo, resumo, corpo_md, fontes, tempo_leitura, publicado_em, atualizado_em,
       capa:imagens(${COLUNAS_IMAGEM}),
       santo:santos(nome, slug, nascimento, morte, canonizacao, festa, retrato:imagens(${COLUNAS_IMAGEM})),
       tags(nome, slug)`,
    )
    .eq("slug", slug)
    .eq("status", "publicado")
    .maybeSingle<HistoriaCompleta>();

  if (error) {
    console.error("historiaPorSlug:", error.message);
    return null;
  }
  return data;
}

/** Slugs publicados, para generateStaticParams. */
export async function slugsPublicados(): Promise<string[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("historias");

  const { data, error } = await createClient()
    .from("historias")
    .select("slug")
    .eq("status", "publicado");
  if (error) {
    console.error("slugsPublicados:", error.message);
    return [];
  }
  return (data ?? []).map((h) => h.slug);
}
