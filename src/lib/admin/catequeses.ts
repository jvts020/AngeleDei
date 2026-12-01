import "server-only";
import { COLUNAS_IMAGEM, type Imagem, urlImagem } from "@/lib/dados/imagens";
import type { Status } from "@/lib/historias-regras";
import { createClient } from "@/lib/supabase/server";

// Consultas do admin de catequeses (cliente com cookies, sem "use cache").

export type CatequeseLinha = {
  id: number;
  ordem: number;
  titulo: string;
  slug: string;
  status: Status;
  atualizado_em: string;
};

export type CatequeseEdicao = {
  id: number;
  ordem: number;
  titulo: string;
  slug: string;
  resumo: string | null;
  corpo_md: string;
  referencias_cic: string | null;
  fontes: string | null;
  status: Status;
  capa: (Imagem & { url: string }) | null;
};

export async function listarCatequeses(): Promise<CatequeseLinha[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("catequeses")
    .select("id, ordem, titulo, slug, status, atualizado_em")
    .order("ordem")
    .returns<CatequeseLinha[]>();
  if (error) {
    console.error("listarCatequeses:", error.message);
    return [];
  }
  return data ?? [];
}

export async function catequesePorId(
  id: number,
): Promise<CatequeseEdicao | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("catequeses")
    .select(
      `id, ordem, titulo, slug, resumo, corpo_md, referencias_cic, fontes, status, capa:imagens(${COLUNAS_IMAGEM})`,
    )
    .eq("id", id)
    .maybeSingle<Omit<CatequeseEdicao, "capa"> & { capa: Imagem | null }>();
  if (error) console.error("catequesePorId:", error.message);
  if (!data) return null;
  return {
    ...data,
    capa: data.capa
      ? { ...data.capa, url: urlImagem(data.capa.storage_path) }
      : null,
  };
}

/** Próxima ordem livre (maior + 1), para uma lição nova. */
export async function proximaOrdem(): Promise<number> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("catequeses")
    .select("ordem")
    .order("ordem", { ascending: false })
    .limit(1)
    .maybeSingle<{ ordem: number }>();
  return (data?.ordem ?? 0) + 1;
}
