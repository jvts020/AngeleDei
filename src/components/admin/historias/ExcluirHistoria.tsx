"use client";

import { excluirHistoria } from "@/lib/acoes/historias";
import { DialogoConfirmacao } from "../DialogoConfirmacao";

export function ExcluirHistoria({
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
      aria-labelledby="excluir-historia"
      className="rounded-xl border border-borda p-5"
    >
      <h2
        id="excluir-historia"
        className="font-serif text-xl font-semibold text-titulo"
      >
        Excluir história
      </h2>
      <p className="mb-4 mt-1 text-sm text-texto-suave">
        Remove a história e as ligações com as tags. A capa e o santo continuam.
      </p>
      <DialogoConfirmacao
        rotuloBotao="Excluir…"
        titulo={`Excluir “${titulo}”?`}
        rotuloConfirmar="Excluir definitivamente"
        rotuloPendente="Excluindo…"
        aoConfirmar={async () => (await excluirHistoria(id)).erro}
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
