import "server-only";
import { COLUNAS_IMAGEM, type Imagem, urlImagem } from "@/lib/dados/imagens";
import type { Status } from "@/lib/historias-regras";
import { createClient } from "@/lib/supabase/server";

// Consultas do admin de histórias (cliente com cookies, sem "use cache").

export type Tag = { id: number; nome: string; slug: string };

export type HistoriaLinha = {
  id: number;
  titulo: string;
  slug: string;
  status: Status;
  publicado_em: string | null;
  atualizado_em: string;
  santo: { nome: string } | null;
};

export type HistoriaEdicao = {
  id: number;
  titulo: string;
  slug: string;
  resumo: string | null;
  corpo_md: string;
  fontes: string | null;
  status: Status;
  publicado_em: string | null;
  santo_id: number | null;
  capa: (Imagem & { url: string }) | null;
  tags: Tag[];
};

function limparBusca(q: string) {
  return q
    .replace(/[%,()*\\]/g, " ")
    .trim()
    .slice(0, 80);
}

export async function listarHistorias({
  q = "",
  status = "",
}: { q?: string; status?: string } = {}): Promise<HistoriaLinha[]> {
  const supabase = await createClient();
  let consulta = supabase
    .from("historias")
    .select(
      "id, titulo, slug, status, publicado_em, atualizado_em, santo:santos(nome)",
    )
    .order("atualizado_em", { ascending: false });
  if (status === "rascunho" || status === "publicado")
    consulta = consulta.eq("status", status);
  const termo = limparBusca(q);
  if (termo) consulta = consulta.ilike("titulo", `%${termo}%`);

  const { data, error } = await consulta.returns<HistoriaLinha[]>();
  if (error) {
    console.error("listarHistorias:", error.message);
    return [];
  }
  return data ?? [];
}

export async function historiaPorId(
  id: number,
): Promise<HistoriaEdicao | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("historias")
    .select(
      `id, titulo, slug, resumo, corpo_md, fontes, status, publicado_em, santo_id, capa:imagens(${COLUNAS_IMAGEM}), tags(id, nome, slug)`,
    )
    .eq("id", id)
    .maybeSingle<Omit<HistoriaEdicao, "capa"> & { capa: Imagem | null }>();
  if (error) console.error("historiaPorId:", error.message);
  if (!data) return null;
  return {
    ...data,
    capa: data.capa
      ? { ...data.capa, url: urlImagem(data.capa.storage_path) }
      : null,
    tags: [...(data.tags ?? [])].sort((a, b) =>
      a.nome.localeCompare(b.nome, "pt-BR"),
    ),
  };
}

export async function opcoesDeSantos(): Promise<
  { id: number; nome: string }[]
> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("santos")
    .select("id, nome")
    .order("nome");
  if (error) console.error("opcoesDeSantos:", error.message);
  return data ?? [];
}

export async function todasAsTags(): Promise<Tag[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("tags")
    .select("id, nome, slug")
    .order("nome");
  if (error) console.error("todasAsTags:", error.message);
  return data ?? [];
}
