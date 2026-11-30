"use client";

import { useState } from "react";
import { excluirSanto, historiasDoSanto } from "@/lib/acoes/santos";
import { DialogoConfirmacao } from "../DialogoConfirmacao";

export function ExcluirSanto({
  id,
  nome,
  totalHistorias,
}: {
  id: number;
  nome: string;
  totalHistorias: number;
}) {
  const [total, setTotal] = useState(totalHistorias);

  return (
    <section
      aria-labelledby="excluir-santo"
      className="rounded-xl border border-borda p-5"
    >
      <h2
        id="excluir-santo"
        className="font-serif text-xl font-semibold text-titulo"
      >
        Excluir santo
      </h2>
      <p className="mb-4 mt-1 text-sm text-texto-suave">
        As histórias ligadas a ele continuam publicadas, mas sem santo
        vinculado.
      </p>
      <DialogoConfirmacao
        rotuloBotao="Excluir…"
        titulo={`Excluir “${nome}”?`}
        rotuloConfirmar="Excluir definitivamente"
        rotuloPendente="Excluindo…"
        // Recontagem com dados frescos ao abrir.
        aoAbrir={() =>
          historiasDoSanto(id).then((n) => n !== null && setTotal(n))
        }
        aoConfirmar={async () => (await excluirSanto(id)).erro}
      >
        {total > 0 ? (
          <p className="font-medium text-destaque">
            {total} {total === 1 ? "história ficará" : "histórias ficarão"} sem
            santo vinculado.
          </p>
        ) : (
          <p className="text-texto-suave">
            Nenhuma história está ligada a este santo.
          </p>
        )}
        <p className="text-texto-suave">Não dá para desfazer.</p>
      </DialogoConfirmacao>
    </section>
  );
}
