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
