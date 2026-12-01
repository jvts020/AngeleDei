import "server-only";
import { COLUNAS_IMAGEM, type Imagem, urlImagem } from "@/lib/dados/imagens";
import { createClient } from "@/lib/supabase/server";

// Consultas do admin de coros (os 9 são fixos: só se edita descrição e imagem).

export type CoroAdmin = {
  id: number;
  hierarquia: number;
  nome: string;
  descricao_md: string | null;
  significado: string | null;
  missao: string | null;
  referencias: string | null;
  frase: string | null;
  imagem: (Imagem & { url: string }) | null;
};

type Linha = Omit<CoroAdmin, "imagem"> & { imagem: Imagem | null };

const COLUNAS = `id, hierarquia, nome, descricao_md, significado, missao, referencias, frase, imagem:imagens(${COLUNAS_IMAGEM})`;

function comUrl(c: Linha): CoroAdmin {
  return {
    ...c,
    imagem: c.imagem
      ? { ...c.imagem, url: urlImagem(c.imagem.storage_path) }
      : null,
  };
}

export async function listarCorosAdmin(): Promise<CoroAdmin[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("coros")
    .select(COLUNAS)
    .order("id")
    .returns<Linha[]>();
  if (error) console.error("listarCorosAdmin:", error.message);
  return (data ?? []).map(comUrl);
}

export async function coroPorId(id: number): Promise<CoroAdmin | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("coros")
    .select(COLUNAS)
    .eq("id", id)
    .maybeSingle<Linha>();
  if (error) console.error("coroPorId:", error.message);
  return data ? comUrl(data) : null;
}
