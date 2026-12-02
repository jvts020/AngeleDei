import { listarInscritos } from "@/lib/admin/inscritos";
import { lerSessao } from "@/lib/auth/sessao";

// Exportação dos inscritos em CSV (Excel em português: separador ";" e BOM
// UTF-8 para os acentos). Só para a equipe logada.

const celula = (v: string) => `"${v.replace(/"/g, '""')}"`;

const dataHora = (iso: string | null) =>
  iso
    ? new Intl.DateTimeFormat("pt-BR", {
        timeZone: "America/Sao_Paulo",
        dateStyle: "short",
        timeStyle: "short",
      }).format(new Date(iso))
    : "";

export async function GET() {
  if ((await lerSessao()).estado !== "ok")
    return new Response("Não autorizado.", { status: 401 });

  const inscritos = await listarInscritos();
  const linhas = [
    ["E-mail", "Consentimento", "Origem", "Confirmado", "Cadastro"],
    ...inscritos.map((i) => [
      i.email,
      dataHora(i.consentimento_em),
      i.origem ?? "",
      i.confirmado ? "sim" : "não",
      dataHora(i.criado_em),
    ]),
  ];
  const csv = "﻿" + linhas.map((l) => l.map(celula).join(";")).join("\r\n");
  const hoje = new Date().toISOString().slice(0, 10);

  return new Response(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="inscritos-${hoje}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
