import { cacheLife, cacheTag } from "next/cache";
import { festasParaAgenda, type Festa } from "@/lib/dados/festas";
import { hojeSaoPaulo } from "@/lib/dados/tempo";
import { ROTULO_TIPO } from "@/lib/festas-regras";
import {
  dataIcs,
  escaparIcs as escapar,
  FUSO_SAO_PAULO,
  montarIcs,
} from "@/lib/ics";
import { urlAbsoluta } from "@/lib/site";

// /calendario.ics: as datas de "O ano com os anjos" para assinar ou importar
// (Google Agenda, iPhone, Outlook). Um evento de dia inteiro por data, que
// se repete todo ano.

function bissexto(ano: number) {
  return (ano % 4 === 0 && ano % 100 !== 0) || ano % 400 === 0;
}

function evento(f: Festa, ano: number, carimbo: string): string[] {
  // 29/02 começa no próximo ano bissexto.
  let anoInicio = ano;
  while (f.dia === 29 && f.mes === 2 && !bissexto(anoInicio)) anoInicio++;

  // DTEND de dia inteiro é exclusivo: dia seguinte ao término.
  const fimDia = f.dia_fim ?? f.dia;
  const fimMes = f.mes_fim ?? f.mes;
  const viraAno = fimMes < f.mes || (fimMes === f.mes && fimDia < f.dia);
  const fim = new Date(
    Date.UTC(viraAno ? anoInicio + 1 : anoInicio, fimMes - 1, fimDia + 1),
  );

  const url = urlAbsoluta(f.link ?? "/calendario");
  const descricao = [f.descricao, url].filter(Boolean).join("\n\n");

  return [
    "BEGIN:VEVENT",
    `UID:festa-${f.id}@angeledei`,
    `DTSTAMP:${carimbo}`,
    `DTSTART;VALUE=DATE:${dataIcs(anoInicio, f.mes, f.dia)}`,
    `DTEND;VALUE=DATE:${dataIcs(fim.getUTCFullYear(), fim.getUTCMonth() + 1, fim.getUTCDate())}`,
    "RRULE:FREQ=YEARLY",
    `SUMMARY:${escapar(f.titulo)}`,
    `DESCRIPTION:${escapar(descricao)}`,
    `URL:${url}`,
    `CATEGORIES:${escapar(ROTULO_TIPO[f.tipo]?.um ?? "Festa")}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
  ];
}

async function gerarIcs(): Promise<string> {
  "use cache";
  cacheLife("hours");
  cacheTag("festas");

  const festas = await festasParaAgenda();
  const ano = hojeSaoPaulo().ano;
  const carimbo = new Date()
    .toISOString()
    .replace(/[-:]/g, "")
    .replace(/\.\d{3}/, "");

  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AngeleDei//O ano com os anjos//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "X-WR-CALNAME:O ano com os anjos",
    `X-WR-CALDESC:${escapar("Festas dos Santos Anjos, santos e devoções. AngeleDei.")}`,
    "X-WR-TIMEZONE:America/Sao_Paulo",
    ...FUSO_SAO_PAULO,
    ...festas.flatMap((f) => evento(f, ano, carimbo)),
    "END:VCALENDAR",
  ];
  return montarIcs(linhas);
}

export async function GET() {
  return new Response(await gerarIcs(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="o-ano-com-os-anjos.ics"',
    },
  });
}
