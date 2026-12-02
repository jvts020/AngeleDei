import { cacheLife, cacheTag } from "next/cache";
import { festasParaAgenda, type Festa } from "@/lib/dados/festas";
import { hojeSaoPaulo } from "@/lib/dados/tempo";
import { ROTULO_TIPO } from "@/lib/festas-regras";
import { urlAbsoluta } from "@/lib/site";

// /calendario.ics: as datas de "O ano com os anjos" para assinar ou importar
// (Google Agenda, iPhone, Outlook). Um evento de dia inteiro por data, que
// se repete todo ano.

/** Escapa texto (RFC 5545, 3.3.11). */
const escapar = (t: string) =>
  t
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");

/** Dobra linhas em 75 bytes (UTF-8) sem partir caracteres. */
function dobrar(linha: string): string {
  const partes: string[] = [];
  let atual = "";
  let bytes = 0;
  for (const ch of linha) {
    const n = Buffer.byteLength(ch);
    // Linhas de continuação começam com um espaço (conta como 1 byte).
    const limite = partes.length === 0 ? 75 : 74;
    if (bytes + n > limite) {
      partes.push(atual);
      atual = "";
      bytes = 0;
    }
    atual += ch;
    bytes += n;
  }
  partes.push(atual);
  return partes.join("\r\n ");
}

const dois = (n: number) => String(n).padStart(2, "0");
const dataIcs = (ano: number, mes: number, dia: number) =>
  `${ano}${dois(mes)}${dois(dia)}`;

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
    // O Brasil não tem horário de verão desde 2019: UTC−3 o ano todo.
    "BEGIN:VTIMEZONE",
    "TZID:America/Sao_Paulo",
    "BEGIN:STANDARD",
    "DTSTART:19700101T000000",
    "TZOFFSETFROM:-0300",
    "TZOFFSETTO:-0300",
    "TZNAME:-03",
    "END:STANDARD",
    "END:VTIMEZONE",
    ...festas.flatMap((f) => evento(f, ano, carimbo)),
    "END:VCALENDAR",
  ];
  return linhas.map(dobrar).join("\r\n") + "\r\n";
}

export async function GET() {
  return new Response(await gerarIcs(), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition": 'attachment; filename="o-ano-com-os-anjos.ics"',
    },
  });
}
