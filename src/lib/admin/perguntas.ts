import "server-only";
import type { Status } from "@/lib/historias-regras";
import {
  CATEGORIAS_PERGUNTA,
  type CategoriaPergunta,
} from "@/lib/perguntas-regras";
import { createClient } from "@/lib/supabase/server";

// Consultas do admin de perguntas (cliente com cookies, sem cache).

export type PerguntaAdmin = {
  id: number;
  slug: string;
  pergunta: string;
  resposta_md: string;
  categoria: CategoriaPergunta;
  ordem: number;
  status: Status;
};

const COLUNAS = "id, slug, pergunta, resposta_md, categoria, ordem, status";

/** Todas as perguntas, por categoria (na ordem das seções) e depois `ordem`. */
export async function listarPerguntas(): Promise<PerguntaAdmin[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perguntas")
    .select(COLUNAS)
    .order("ordem")
    .order("id")
    .returns<PerguntaAdmin[]>();
  if (error) console.error("listarPerguntas:", error.message);
  const posicao = (c: CategoriaPergunta) => CATEGORIAS_PERGUNTA.indexOf(c);
  // sort é estável: dentro da categoria, mantém a ordem do banco.
  return (data ?? []).sort(
    (a, b) => posicao(a.categoria) - posicao(b.categoria),
  );
}

export async function perguntaPorId(id: number): Promise<PerguntaAdmin | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("perguntas")
    .select(COLUNAS)
    .eq("id", id)
    .maybeSingle<PerguntaAdmin>();
  if (error) console.error("perguntaPorId:", error.message);
  return data;
}
