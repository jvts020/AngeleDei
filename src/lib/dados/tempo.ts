// Datas no fuso do site (America/Sao_Paulo). Chamar dentro de funções com
// "use cache": o valor fica congelado até a revalidação (cacheLife).

export type DataLocal = { ano: number; mes: number; dia: number };

export function hojeSaoPaulo(agora = new Date()): DataLocal {
  const [ano, mes, dia] = new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .format(agora)
    .split("-")
    .map(Number);
  return { ano, mes, dia };
}

const DIA_MS = 24 * 60 * 60 * 1000;

/** Dias desde 1970-01-01 para uma data local (útil para rotação diária). */
export function numeroDoDia({ ano, mes, dia }: DataLocal): number {
  return Math.floor(Date.UTC(ano, mes - 1, dia) / DIA_MS);
}

const MESES_CURTOS = [
  "jan",
  "fev",
  "mar",
  "abr",
  "mai",
  "jun",
  "jul",
  "ago",
  "set",
  "out",
  "nov",
  "dez",
];

/** "29 set" */
export function dataCurta(dia: number, mes: number): string {
  return `${dia} ${MESES_CURTOS[mes - 1]}`;
}

export const MESES = [
  "janeiro",
  "fevereiro",
  "março",
  "abril",
  "maio",
  "junho",
  "julho",
  "agosto",
  "setembro",
  "outubro",
  "novembro",
  "dezembro",
];

/** "29 de setembro"; dia 1 vira "1º de outubro" (uso brasileiro). */
export function dataPorExtenso(dia: number, mes: number): string {
  return `${dia === 1 ? "1º" : dia} de ${MESES[mes - 1]}`;
}

/** Dia/mês existem em algum ano? (29/02 vale: existe em anos bissextos). */
export function diaMesValido(dia: number, mes: number): boolean {
  if (!Number.isInteger(dia) || !Number.isInteger(mes)) return false;
  if (mes < 1 || mes > 12 || dia < 1) return false;
  // 2024 é bissexto: cobre 29/02.
  return dia <= new Date(Date.UTC(2024, mes, 0)).getUTCDate();
}

function bissexto(ano: number) {
  return (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;
}

const utc = ({ ano, mes, dia }: DataLocal) => Date.UTC(ano, mes - 1, dia);

/** Dias de `a` até `b` (positivo se `b` for depois). */
export function diferencaDias(a: DataLocal, b: DataLocal): number {
  return Math.round((utc(b) - utc(a)) / DIA_MS);
}

/** Data `n` dias depois de `d`. */
export function somarDias(d: DataLocal, n: number): DataLocal {
  const t = new Date(utc(d) + n * DIA_MS);
  return {
    ano: t.getUTCFullYear(),
    mes: t.getUTCMonth() + 1,
    dia: t.getUTCDate(),
  };
}

/** Último dia do mês (num ano bissexto, se `ano` não for dado). */
export function ultimoDiaDoMes(mes: number, ano = 2024): number {
  return new Date(Date.UTC(ano, mes, 0)).getUTCDate();
}

const DIAS_SEMANA = [
  "domingo",
  "segunda-feira",
  "terça-feira",
  "quarta-feira",
  "quinta-feira",
  "sexta-feira",
  "sábado",
];

/** 0 = domingo … 6 = sábado. */
export function diaDaSemana(d: DataLocal): number {
  return new Date(utc(d)).getUTCDay();
}

/** "terça-feira" */
export function nomeDiaDaSemana(d: DataLocal): string {
  return DIAS_SEMANA[diaDaSemana(d)];
}

/**
 * Período anual (ex.: 15/08 a 28/09; pode virar o ano, ex.: 20/12 a 06/01)
 * que contém `hoje`, ou null se hoje estiver fora dele.
 */
export function periodoContendo(
  inicio: { dia: number; mes: number },
  fim: { dia: number; mes: number },
  hoje: DataLocal,
): { inicio: DataLocal; fim: DataLocal } | null {
  const viraAno =
    fim.mes < inicio.mes || (fim.mes === inicio.mes && fim.dia < inicio.dia);
  for (const ano of [hoje.ano - 1, hoje.ano]) {
    const i = { ano, mes: inicio.mes, dia: inicio.dia };
    const f = { ano: viraAno ? ano + 1 : ano, mes: fim.mes, dia: fim.dia };
    if (utc(i) <= utc(hoje) && utc(hoje) <= utc(f))
      return { inicio: i, fim: f };
  }
  return null;
}

/** Duração em dias (inclusiva) de um período anual. */
export function duracaoPeriodo(
  inicio: { dia: number; mes: number },
  fim: { dia: number; mes: number },
  ano: number,
): number {
  const viraAno =
    fim.mes < inicio.mes || (fim.mes === inicio.mes && fim.dia < inicio.dia);
  return (
    diferencaDias(
      { ano, ...inicio },
      { ano: viraAno ? ano + 1 : ano, ...fim },
    ) + 1
  );
}

/**
 * Dias até a próxima ocorrência de dia/mês a partir de `hoje` (0 = hoje).
 * 29/02 em ano comum pula para o próximo ano bissexto.
 */
export function diasAte(dia: number, mes: number, hoje: DataLocal): number {
  const inicio = Date.UTC(hoje.ano, hoje.mes - 1, hoje.dia);
  let ano = hoje.ano;
  for (let tentativas = 0; tentativas < 9; tentativas++, ano++) {
    if (dia === 29 && mes === 2 && !bissexto(ano)) continue;
    const alvo = Date.UTC(ano, mes - 1, dia);
    if (alvo >= inicio) return Math.round((alvo - inicio) / DIA_MS);
  }
  return Number.POSITIVE_INFINITY;
}
