"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { lerSessao } from "@/lib/auth/sessao";
import { dataPorExtenso, diaMesValido } from "@/lib/dados/tempo";
import { createClient } from "@/lib/supabase/server";

export type DadosFesta = {
  dia: number;
  mes: number;
  titulo: string;
  descricao: string;
};
export type ErrosFesta = Partial<Record<keyof DadosFesta | "geral", string>>;

const MSG_SEM_PERMISSAO =
  "Sua sessão expirou ou você não tem permissão. Entre de novo.";

/** Cria (id = null) ou atualiza uma festa; sucesso volta à lista com aviso. */
export async function salvarFesta(
  id: number | null,
  entrada: DadosFesta,
): Promise<{ ok: false; erros: ErrosFesta }> {
  if ((await lerSessao()).estado !== "ok")
    return { ok: false, erros: { geral: MSG_SEM_PERMISSAO } };

  const e: DadosFesta = {
    dia: Number(entrada.dia),
    mes: Number(entrada.mes),
    titulo: String(entrada.titulo ?? "").trim(),
    descricao: String(entrada.descricao ?? "")
      .replace(/\r\n/g, "\n")
      .trim(),
  };

  const erros: ErrosFesta = {};
  if (!Number.isInteger(e.mes) || e.mes < 1 || e.mes > 12)
    erros.mes = "Escolha o mês.";
  if (!Number.isInteger(e.dia) || e.dia < 1 || e.dia > 31)
    erros.dia = "Informe o dia (1 a 31).";
  else if (!erros.mes && !diaMesValido(e.dia, e.mes))
    erros.dia = `Essa data não existe (${e.dia}/${String(e.mes).padStart(2, "0")}).`;
  if (!e.titulo) erros.titulo = "Informe o título da festa.";
  else if (e.titulo.length > 200) erros.titulo = "Máximo de 200 caracteres.";
  if (e.descricao.length > 2000)
    erros.descricao = "Máximo de 2.000 caracteres.";
  if (Object.keys(erros).length) return { ok: false, erros };

  const supabase = await createClient();
  const linha = {
    dia: e.dia,
    mes: e.mes,
    titulo: e.titulo,
    descricao: e.descricao || null,
  };
  const { error } = id
    ? await supabase.from("festas").update(linha).eq("id", id)
    : await supabase.from("festas").insert(linha);

  if (error) {
    if (error.code === "23505")
      return {
        ok: false,
        erros: {
          titulo: `Já existe uma festa com este título em ${dataPorExtenso(e.dia, e.mes)}.`,
        },
      };
    console.error("salvarFesta:", error.code, error.message);
    return {
      ok: false,
      erros: { geral: "Não foi possível salvar. Tente de novo." },
    };
  }

  updateTag("festas");
  redirect("/admin/festas?aviso=salva");
}

export async function excluirFesta(
  id: number,
): Promise<{ ok: false; erro: string }> {
  if ((await lerSessao()).estado !== "ok")
    return { ok: false, erro: MSG_SEM_PERMISSAO };
  const supabase = await createClient();
  const { error } = await supabase.from("festas").delete().eq("id", id);
  if (error) {
    console.error("excluirFesta:", error.message);
    return { ok: false, erro: "Não foi possível excluir a festa." };
  }
  updateTag("festas");
  redirect("/admin/festas?aviso=excluida");
}
