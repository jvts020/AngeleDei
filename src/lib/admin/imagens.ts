import "server-only";
import { COLUNAS_IMAGEM, type Imagem, urlImagem } from "@/lib/dados/imagens";
import { pastaDoCaminho } from "@/lib/imagens-config";
import { createClient } from "@/lib/supabase/server";

// Consultas do admin de imagens. Usam o cliente com cookies (RLS do editor),
// sem "use cache": o admin precisa ver sempre o estado atual.

export type ImagemAdmin = Imagem & {
  url: string;
  pasta: string;
  criado_em: string;
};

function comUrl(img: Imagem & { criado_em: string }): ImagemAdmin {
  return {
    ...img,
    url: urlImagem(img.storage_path),
    pasta: pastaDoCaminho(img.storage_path),
  };
}

// Remove caracteres que quebram o filtro .or() do PostgREST.
function limparBusca(q: string) {
  return q
    .replace(/[%,()*\\]/g, " ")
    .trim()
    .slice(0, 80);
}

export async function listarImagens({
  q = "",
  pasta = "",
  limite = 120,
}: { q?: string; pasta?: string; limite?: number } = {}): Promise<
  ImagemAdmin[]
> {
  const supabase = await createClient();
  let consulta = supabase
    .from("imagens")
    .select(`${COLUNAS_IMAGEM}, criado_em`)
    .order("criado_em", { ascending: false })
    .limit(limite);

  if (pasta) consulta = consulta.ilike("storage_path", `${pasta}/%`);
  const termo = limparBusca(q);
  if (termo)
    consulta = consulta.or(`titulo.ilike.%${termo}%,alt.ilike.%${termo}%`);

  const { data, error } =
    await consulta.returns<(Imagem & { criado_em: string })[]>();
  if (error) {
    console.error("listarImagens:", error.message);
    return [];
  }
  return (data ?? []).map(comUrl);
}

export async function imagemPorId(id: number): Promise<ImagemAdmin | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("imagens")
    .select(`${COLUNAS_IMAGEM}, criado_em`)
    .eq("id", id)
    .maybeSingle<Imagem & { criado_em: string }>();
  if (error) console.error("imagemPorId:", error.message);
  return data ? comUrl(data) : null;
}

export type UsosImagem = {
  total: number;
  santos: number;
  historias: number;
  catequeses: number;
  coros: number;
};

/** Onde a imagem é usada (santos.retrato_id, historias.capa_id, ...). */
export async function contarUsos(id: number): Promise<UsosImagem> {
  const supabase = await createClient();
  const contar = async (tabela: string, coluna: string) => {
    const { count, error } = await supabase
      .from(tabela)
      .select("*", { count: "exact", head: true })
      .eq(coluna, id);
    if (error) console.error(`contarUsos(${tabela}):`, error.message);
    return count ?? 0;
  };
  const [santos, historias, catequeses, coros] = await Promise.all([
    contar("santos", "retrato_id"),
    contar("historias", "capa_id"),
    contar("catequeses", "capa_id"),
    contar("coros", "imagem_id"),
  ]);
  return {
    total: santos + historias + catequeses + coros,
    santos,
    historias,
    catequeses,
    coros,
  };
}
