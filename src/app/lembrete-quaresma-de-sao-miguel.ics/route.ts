import { dataIcs, escaparIcs, montarIcs } from "@/lib/ics";
import { FIM, INICIO, LEMBRETE } from "@/lib/quaresma";
import { urlAbsoluta } from "@/lib/site";

// Lembrete da Quaresma de São Miguel para o calendário do celular (iPhone,
// Outlook, Google Agenda importando o arquivo). Dois eventos anuais:
// o aviso em 12/8 (com alarme às 9h) e o período de 15/8 a 29/9.
// Tudo fixo: o arquivo é gerado no build.

// Ano inicial fixo; a repetição anual leva às próximas datas.
const ANO = 2026;
// Carimbo fixo (data em que o lembrete foi criado): sem Date no build.
const CARIMBO = "20261203T000000Z";

export function GET() {
  const url = urlAbsoluta(LEMBRETE.caminho);
  const linhas = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AngeleDei//Quaresma de São Miguel//PT-BR",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    "UID:lembrete-quaresma-sao-miguel@angeledei",
    `DTSTAMP:${CARIMBO}`,
    `DTSTART;VALUE=DATE:${dataIcs(ANO, LEMBRETE.mes, LEMBRETE.dia)}`,
    `DTEND;VALUE=DATE:${dataIcs(ANO, LEMBRETE.mes, LEMBRETE.dia + 1)}`,
    "RRULE:FREQ=YEARLY",
    `SUMMARY:${escaparIcs(LEMBRETE.titulo)}`,
    `DESCRIPTION:${escaparIcs(`${LEMBRETE.descricao}\n\n${url}`)}`,
    `URL:${url}`,
    "TRANSP:TRANSPARENT",
    "BEGIN:VALARM",
    "ACTION:DISPLAY",
    `DESCRIPTION:${escaparIcs(LEMBRETE.titulo)}`,
    // Evento de dia inteiro: 9h do próprio dia.
    "TRIGGER:PT9H",
    "END:VALARM",
    "END:VEVENT",
    "BEGIN:VEVENT",
    "UID:periodo-quaresma-sao-miguel@angeledei",
    `DTSTAMP:${CARIMBO}`,
    `DTSTART;VALUE=DATE:${dataIcs(ANO, INICIO.mes, INICIO.dia)}`,
    // DTEND de dia inteiro é exclusivo: 30/9.
    `DTEND;VALUE=DATE:${dataIcs(ANO, FIM.mes, FIM.dia + 1)}`,
    "RRULE:FREQ=YEARLY",
    "SUMMARY:Quaresma de São Miguel",
    `DESCRIPTION:${escaparIcs(`Orações de cada dia: ${url}#oracoes`)}`,
    `URL:${url}`,
    "TRANSP:TRANSPARENT",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return new Response(montarIcs(linhas), {
    headers: {
      "Content-Type": "text/calendar; charset=utf-8",
      "Content-Disposition":
        'attachment; filename="lembrete-quaresma-de-sao-miguel.ics"',
    },
  });
}
