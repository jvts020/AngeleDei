import { cacheLife, cacheTag } from "next/cache";
import type { TipoFesta } from "@/lib/festas-regras";
import { createClient } from "@/lib/supabase/public";
import {
  dataCurta,
  diaDaSemana,
  diasAte,
  diferencaDias,
  duracaoPeriodo,
  hojeSaoPaulo,
  periodoContendo,
  somarDias,
  ultimoDiaDoMes,
  type DataLocal,
} from "./tempo";

export type Festa = {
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

export type FestaCalculada = Festa & {
  /** Tem data de término (ex.: Quaresma de São Miguel). */
  periodo: boolean;
  /** Período em curso hoje. */
  ativo: boolean;
  /** "Dia N de T" do período ativo (N) e duração do período (T). */
  diaDoPeriodo: number | null;
  totalDias: number | null;
  /** Dias até a próxima ocorrência (0 = hoje ou período em curso). */
  diasFaltando: number;
  /** Data da próxima ocorrência (ou início do período em curso). */
  proximaData: DataLocal;
};

/** Uma linha na grade de um mês (períodos aparecem em todos os meses). */
export type ItemMes = {
  id: number;
  tipo: TipoFesta;
  titulo: string;
  link: string | null;
  /** "29" para datas; "15 ago – 28 set" para períodos. */
  data: string;
  periodo: boolean;
  /** Já passou neste ano (e não está em curso). */
  passada: boolean;
  /** Para ordenar dentro do mês. */
  ordem: number;
};

export type AnoDosAnjos = {
  hoje: DataLocal;
  /** Hoje é terça-feira (dia dedicado aos Santos Anjos)? */
  terca: boolean;
  /** Pela próxima ocorrência; períodos em curso primeiro. */
  festas: FestaCalculada[];
  /** 12 meses (índice 0 = janeiro). */
  meses: ItemMes[][];
};

const antes = (
  a: { mes: number; dia: number },
  b: { mes: number; dia: number },
) => a.mes < b.mes || (a.mes === b.mes && a.dia < b.dia);

function calcular(f: Festa, hoje: DataLocal): FestaCalculada {
  const fim =
    f.dia_fim != null && f.mes_fim != null
      ? { dia: f.dia_fim, mes: f.mes_fim }
      : null;
  const inicio = { dia: f.dia, mes: f.mes };
  const emCurso = fim ? periodoContendo(inicio, fim, hoje) : null;
  const diasFaltando = emCurso ? 0 : diasAte(f.dia, f.mes, hoje);
  const proximaData = emCurso ? emCurso.inicio : somarDias(hoje, diasFaltando);
  return {
    ...f,
    periodo: fim !== null,
    ativo: emCurso !== null,
    diaDoPeriodo: emCurso ? diferencaDias(emCurso.inicio, hoje) + 1 : null,
    totalDias: fim ? duracaoPeriodo(inicio, fim, proximaData.ano) : null,
    diasFaltando,
    proximaData,
  };
}

/** Distribui as datas pelos 12 meses do ano corrente. */
function montarMeses(festas: FestaCalculada[], hoje: DataLocal): ItemMes[][] {
  const meses: ItemMes[][] = Array.from({ length: 12 }, () => []);
  for (const f of festas) {
    const base = { id: f.id, tipo: f.tipo, titulo: f.titulo, link: f.link };
    if (!f.periodo) {
      meses[f.mes - 1].push({
        ...base,
        data: String(f.dia),
        periodo: false,
        passada: antes(f, hoje),
        ordem: f.dia,
      });
      continue;
    }
    // Período: aparece em cada mês que cruza (com a faixa inteira).
    const rotulo = `${dataCurta(f.dia, f.mes)} – ${dataCurta(f.dia_fim!, f.mes_fim!)}`;
    for (let m = f.mes, n = 0; n < 12; n++, m = (m % 12) + 1) {
      const fimNoMes =
        m === f.mes_fim ? f.dia_fim! : ultimoDiaDoMes(m, hoje.ano);
      meses[m - 1].push({
        ...base,
        data: rotulo,
        periodo: true,
        passada: !f.ativo && antes({ mes: m, dia: fimNoMes }, hoje),
        ordem: m === f.mes ? f.dia : 0,
      });
      if (m === f.mes_fim) break;
    }
  }
  for (const lista of meses)
    lista.sort((a, b) => a.ordem - b.ordem || a.titulo.localeCompare(b.titulo));
  return meses;
}

/**
 * Calendário "O ano com os anjos" a partir de hoje (São Paulo). Revalida a
 * cada hora: "faltam N dias" pode levar até ~1h para virar depois da
 * meia-noite.
 */
export async function anoDosAnjos(): Promise<AnoDosAnjos> {
  "use cache";
  cacheLife("hours");
  cacheTag("festas");

  const hoje = hojeSaoPaulo();
  const { data, error } = await createClient()
    .from("festas")
    .select("id, dia, mes, titulo, descricao, tipo, dia_fim, mes_fim, link")
    .returns<Festa[]>();
  if (error) console.error("anoDosAnjos:", error.message);

  const festas = (data ?? [])
    .map((f) => calcular(f, hoje))
    .sort(
      (a, b) =>
        Number(b.ativo) - Number(a.ativo) ||
        a.diasFaltando - b.diasFaltando ||
        a.id - b.id,
    );

  return {
    hoje,
    terca: diaDaSemana(hoje) === 2,
    festas,
    meses: montarMeses(festas, hoje),
  };
}

/** Todas as datas, para o arquivo .ics (sem cálculos do dia). */
export async function festasParaAgenda(): Promise<Festa[]> {
  "use cache";
  cacheLife("hours");
  cacheTag("festas");

  const { data, error } = await createClient()
    .from("festas")
    .select("id, dia, mes, titulo, descricao, tipo, dia_fim, mes_fim, link")
    .order("mes")
    .order("dia")
    .returns<Festa[]>();
  if (error) console.error("festasParaAgenda:", error.message);
  return data ?? [];
}

/** "Em curso · dia N de T", "Hoje", "Amanhã" ou "Faltam N dias". */
export function situacaoFesta(f: FestaCalculada): string {
  if (f.ativo && f.diaDoPeriodo && f.totalDias)
    return `Em curso · dia ${f.diaDoPeriodo} de ${f.totalDias}`;
  if (f.diasFaltando === 0) return "Hoje";
  if (f.diasFaltando === 1) return "Amanhã";
  return `Faltam ${f.diasFaltando.toLocaleString("pt-BR")} dias`;
}
