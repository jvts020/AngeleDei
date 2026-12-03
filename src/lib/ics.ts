// Peças comuns dos arquivos de calendário (.ics, RFC 5545).

/** Escapa texto (RFC 5545, 3.3.11). */
export const escaparIcs = (t: string) =>
  t
    .replace(/\\/g, "\\\\")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,")
    .replace(/\r?\n/g, "\\n");

/** Dobra linhas em 75 bytes (UTF-8) sem partir caracteres. */
export function dobrarIcs(linha: string): string {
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

export const dataIcs = (ano: number, mes: number, dia: number) =>
  `${ano}${dois(mes)}${dois(dia)}`;

/** O Brasil não tem horário de verão desde 2019: UTC−3 o ano todo. */
export const FUSO_SAO_PAULO = [
  "BEGIN:VTIMEZONE",
  "TZID:America/Sao_Paulo",
  "BEGIN:STANDARD",
  "DTSTART:19700101T000000",
  "TZOFFSETFROM:-0300",
  "TZOFFSETTO:-0300",
  "TZNAME:-03",
  "END:STANDARD",
  "END:VTIMEZONE",
];

/** Junta as linhas no formato do arquivo (CRLF, linhas dobradas). */
export const montarIcs = (linhas: string[]) =>
  linhas.map(dobrarIcs).join("\r\n") + "\r\n";
