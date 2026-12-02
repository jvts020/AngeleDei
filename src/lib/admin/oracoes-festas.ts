import "server-only";
import type { Status } from "@/lib/historias-regras";
import type { TipoFesta } from "@/lib/festas-regras";
import type { CategoriaOracao } from "@/lib/oracoes-regras";
import { createClient } from "@/lib/supabase/server";

// Consultas do admin de orações e festas (cliente com cookies, sem cache).

export type OracaoAdmin = {
  id: number;
  slug: string;
  titulo: string;
  texto: string;
  origem: string | null;
  ordem: number | null;
  categoria: CategoriaOracao | null;
  par_slug: string | null;
  status: Status;
};

export type FestaAdmin = {
  id: number;
  dia: number;
  mes: number;
  titulo: string;
  descricao: string | null;
  tipo: TipoFesta;
  dia_fim: number | null;
  mes_fim: number | null;
  link: string | null;
};

export async function listarOracoes(): Promise<OracaoAdmin[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("oracoes")
    .select(
      "id, slug, titulo, texto, origem, categoria, par_slug, ordem, status",
    )
    .order("ordem", { ascending: true, nullsFirst: false })
    .order("id")
    .returns<OracaoAdmin[]>();
  if (error) console.error("listarOracoes:", error.message);
  return data ?? [];
}

export async function oracaoPorId(id: number): Promise<OracaoAdmin | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("oracoes")
    .select(
      "id, slug, titulo, texto, origem, categoria, par_slug, ordem, status",
    )
    .eq("id", id)
    .maybeSingle<OracaoAdmin>();
  if (error) console.error("oracaoPorId:", error.message);
  return data;
}

export async function listarFestas(): Promise<FestaAdmin[]> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("festas")
    .select("id, dia, mes, titulo, descricao, tipo, dia_fim, mes_fim, link")
    .order("mes")
    .order("dia")
    .order("titulo")
    .returns<FestaAdmin[]>();
  if (error) console.error("listarFestas:", error.message);
  return data ?? [];
}

export async function festaPorId(id: number): Promise<FestaAdmin | null> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("festas")
    .select("id, dia, mes, titulo, descricao, tipo, dia_fim, mes_fim, link")
    .eq("id", id)
    .maybeSingle<FestaAdmin>();
  if (error) console.error("festaPorId:", error.message);
  return data;
}
