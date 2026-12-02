"use server";

import { updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { lerSessao } from "@/lib/auth/sessao";
import { dataPorExtenso, diaMesValido } from "@/lib/dados/tempo";
import {
  ehTipoFesta,
  LINK_INTERNO_RE,
  type TipoFesta,
} from "@/lib/festas-regras";
import { createClient } from "@/lib/supabase/server";

export type DadosFesta = {
  dia: number;
  mes: number;
  titulo: string;
  descricao: string;
  tipo: TipoFesta;
  /** Término opcional (períodos): NaN/0 = sem término. */
  dia_fim: number;
  mes_fim: number;
  link: string;
};
export type ErrosFesta = Partial<
  Record<keyof DadosFesta | "fim" | "geral", string>
>;

const MSG_SEM_PERMISSAO =
  "Sua sessão expirou ou você não tem permissão. Entre de novo.";

/** Cria (id = null) ou atualiza uma data; sucesso volta à lista com aviso. */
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
    tipo: entrada.tipo,
    dia_fim: Number(entrada.dia_fim),
    mes_fim: Number(entrada.mes_fim),
    link: String(entrada.link ?? "").trim(),
  };

  const erros: ErrosFesta = {};
  if (!Number.isInteger(e.mes) || e.mes < 1 || e.mes > 12)
    erros.mes = "Escolha o mês.";
  if (!Number.isInteger(e.dia) || e.dia < 1 || e.dia > 31)
    erros.dia = "Informe o dia (1 a 31).";
  else if (!erros.mes && !diaMesValido(e.dia, e.mes))
    erros.dia = `Essa data não existe (${e.dia}/${String(e.mes).padStart(2, "0")}).`;

  // Término: ou os dois (dia e mês) ou nenhum.
  const temDiaFim = Number.isInteger(e.dia_fim) && e.dia_fim > 0;
  const temMesFim = Number.isInteger(e.mes_fim) && e.mes_fim > 0;
  const temFim = temDiaFim || temMesFim;
  if (temFim) {
    if (!temDiaFim || !temMesFim)
      erros.fim = "Informe o dia e o mês do término, ou deixe os dois vazios.";
    else if (!diaMesValido(e.dia_fim, e.mes_fim))
      erros.fim = `Essa data não existe (${e.dia_fim}/${String(e.mes_fim).padStart(2, "0")}).`;
    else if (e.dia_fim === e.dia && e.mes_fim === e.mes)
      erros.fim = "O término é igual ao início; deixe vazio para uma data só.";
  }

  if (!e.titulo) erros.titulo = "Informe o título.";
  else if (e.titulo.length > 200) erros.titulo = "Máximo de 200 caracteres.";
  if (e.descricao.length > 2000)
    erros.descricao = "Máximo de 2.000 caracteres.";
  if (!ehTipoFesta(e.tipo)) erros.tipo = "Escolha o tipo.";
  if (e.link && (!LINK_INTERNO_RE.test(e.link) || e.link.length > 200))
    erros.link = "Use um endereço do site, ex.: /historias/slug";
  if (Object.keys(erros).length) return { ok: false, erros };

  const supabase = await createClient();
  const linha = {
    dia: e.dia,
    mes: e.mes,
    titulo: e.titulo,
    descricao: e.descricao || null,
    tipo: e.tipo,
    dia_fim: temFim ? e.dia_fim : null,
    mes_fim: temFim ? e.mes_fim : null,
    link: e.link || null,
  };
  const { error } = id
    ? await supabase.from("festas").update(linha).eq("id", id)
    : await supabase.from("festas").insert(linha);

  if (error) {
    if (error.code === "23505")
      return {
        ok: false,
        erros: {
          titulo: `Já existe uma data com este título em ${dataPorExtenso(e.dia, e.mes)}.`,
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
    return { ok: false, erro: "Não foi possível excluir a data." };
  }
  updateTag("festas");
  redirect("/admin/festas?aviso=excluida");
}
