"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import type { Inscrito } from "@/lib/admin/inscritos";
import { excluirInscrito } from "@/lib/acoes/inscritos";
import { ORIGENS } from "@/lib/newsletter-regras";
import { DialogoConfirmacao } from "../DialogoConfirmacao";
import { CAMPO } from "../estilos";

const data = new Intl.DateTimeFormat("pt-BR", {
  timeZone: "America/Sao_Paulo",
  dateStyle: "short",
  timeStyle: "short",
});

const rotuloOrigem = (o: string | null) =>
  o ? (ORIGENS[o as keyof typeof ORIGENS] ?? o) : "—";

/** Tabela de inscritos com busca por e-mail e exclusão (com confirmação). */
export function TabelaInscritos({ inscritos }: { inscritos: Inscrito[] }) {
  const router = useRouter();
  const [busca, setBusca] = useState("");
  const termo = busca.trim().toLowerCase();
  const visiveis = useMemo(
    () =>
      termo
        ? inscritos.filter((i) => i.email.toLowerCase().includes(termo))
        : inscritos,
    [inscritos, termo],
  );

  return (
    <div className="mt-6">
      <label htmlFor="busca-inscritos" className="sr-only">
        Buscar por e-mail
      </label>
      <input
        id="busca-inscritos"
        type="search"
        value={busca}
        onChange={(e) => setBusca(e.target.value)}
        placeholder="Buscar por e-mail…"
        className={`${CAMPO} h-11 max-w-[360px]`}
      />
      <p role="status" className="mt-3 text-sm text-texto-suave">
        {termo ? `${visiveis.length} de ${inscritos.length} encontrados` : ""}
      </p>

      {visiveis.length === 0 ? (
        <p className="mt-4 text-sm text-texto-suave">
          {inscritos.length === 0
            ? "Ninguém inscrito ainda."
            : "Nenhum e-mail encontrado."}
        </p>
      ) : (
        <div className="mt-2 overflow-x-auto rounded-xl border border-borda">
          <table className="w-full min-w-[640px] text-left text-sm">
            <caption className="sr-only">Inscritos na newsletter</caption>
            <thead className="bg-superficie-alt text-xs uppercase tracking-[1px] text-texto-suave">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  E-mail
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Consentimento
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Origem
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Confirmado
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  <span className="sr-only">Ações</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borda bg-superficie">
              {visiveis.map((i) => (
                <tr key={i.id}>
                  <td className="break-all px-4 py-2 font-medium text-titulo">
                    {i.email}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2 tabular-nums text-texto">
                    {i.consentimento_em
                      ? data.format(new Date(i.consentimento_em))
                      : "—"}
                  </td>
                  <td className="px-4 py-2 text-texto">
                    {rotuloOrigem(i.origem)}
                  </td>
                  <td className="px-4 py-2">
                    {i.confirmado ? (
                      <span className="rounded-full border border-destaque px-2.5 py-0.5 text-xs font-semibold text-destaque">
                        Sim
                      </span>
                    ) : (
                      <span className="text-texto-suave">Não</span>
                    )}
                  </td>
                  <td className="px-4 py-2 text-right">
                    <DialogoConfirmacao
                      rotuloBotao="Excluir"
                      titulo={`Excluir ${i.email}?`}
                      rotuloConfirmar="Excluir definitivamente"
                      rotuloPendente="Excluindo…"
                      aoConfirmar={async () => {
                        const erro = await excluirInscrito(i.id);
                        if (erro) return erro;
                        router.refresh();
                      }}
                    >
                      <p className="text-texto-suave">
                        O e-mail sai da lista da newsletter. Não dá para
                        desfazer.
                      </p>
                    </DialogoConfirmacao>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
