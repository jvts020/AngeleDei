import "server-only";
import { COLUNAS_IMAGEM, type Imagem, urlImagem } from "@/lib/dados/imagens";
import { createClient } from "@/lib/supabase/server";

// Consultas do admin de santos (cliente com cookies, sem "use cache").

export type SantoAdmin = {
  id: number;
  nome: string;
  slug: string;
  resumo: string | null;
  nascimento: string | null;
  morte: string | null;
  canonizacao: string | null;
  festa: string | null;
  retrato: (Imagem & { url: string }) | null;
  totalHistorias: number;
};

type Linha = Omit<SantoAdmin, "retrato" | "totalHistorias"> & {
  retrato: Imagem | null;
  historias: { count: number }[];
};

const COLUNAS = `id, nome, slug, resumo, nascimento, morte, canonizacao, festa, retrato:imagens(${COLUNAS_IMAGEM}), historias(count)`;

function normalizar({ historias, retrato, ...resto }: Linha): SantoAdmin {
  return {
    ...resto,
    retrato: retrato
      ? { ...retrato, url: urlImagem(retrato.storage_path) }
      : null,
    totalHistorias: historias?.[0]?.count ?? 0,
  };
}

function limparBusca(q: string) {
  return q
    .replace(/[%,()*\\]/g, " ")
    .trim()
    .slice(0, 80);
}

export async function listarSantos(q = ""): Promise<SantoAdmin[]> {
  const supabase = await createClient();
  let consulta = supabase.from("santos").select(COLUNAS).order("nome");
  const termo = limparBusca(q);
  if (termo) consulta = consulta.ilike("nome", `%${termo}%`);
  const { data, error } = await consulta.returns<Linha[]>();
  if (error) {
    console.error("listarSantos:", error.message);
    return [];
  }
  return (data ?? []).map(normalizar);
}

export async function santoPorId(id: number): Promise<SantoAdmin | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("santos")
    .select(COLUNAS)
    .eq("id", id)
    .maybeSingle<Linha>();
  if (error) console.error("santoPorId:", error.message);
  return data ? normalizar(data) : null;
}

/** Histórias ligadas ao santo (inclui rascunhos: o editor vê todas). */
export async function contarHistoriasDoSanto(id: number): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase
    .from("historias")
    .select("*", { count: "exact", head: true })
    .eq("santo_id", id);
  if (error) console.error("contarHistoriasDoSanto:", error.message);
  return count ?? 0;
}
