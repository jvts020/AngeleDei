"use client";

import { excluirCatequese } from "@/lib/acoes/catequeses";
import { DialogoConfirmacao } from "../DialogoConfirmacao";

export function ExcluirCatequese({
  id,
  titulo,
  publicada,
}: {
  id: number;
  titulo: string;
  publicada: boolean;
}) {
  return (
    <section
      aria-labelledby="excluir-catequese"
      className="rounded-xl border border-borda p-5"
    >
      <h2
        id="excluir-catequese"
        className="font-serif text-xl font-semibold text-titulo"
      >
        Excluir lição
      </h2>
      <p className="mb-4 mt-1 text-sm text-texto-suave">
        As demais lições mantêm a ordem; reordene depois se precisar.
      </p>
      <DialogoConfirmacao
        rotuloBotao="Excluir…"
        titulo={`Excluir “${titulo}”?`}
        rotuloConfirmar="Excluir definitivamente"
        rotuloPendente="Excluindo…"
        aoConfirmar={async () => (await excluirCatequese(id)).erro}
      >
        {publicada && (
          <p className="font-medium text-destaque">
            Ela está publicada e sairá do site imediatamente.
          </p>
        )}
        <p className="text-texto-suave">Não dá para desfazer.</p>
      </DialogoConfirmacao>
    </section>
  );
}
