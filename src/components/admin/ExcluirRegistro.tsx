"use client";

import { DialogoConfirmacao } from "./DialogoConfirmacao";

/**
 * Bloco "Excluir …" com diálogo de confirmação. A Server Action vem como
 * prop (já ligada ao id) e redireciona em caso de sucesso.
 */
export function ExcluirRegistro({
  titulo,
  explicacao,
  nome,
  aviso,
  excluir,
}: {
  titulo: string;
  explicacao: string;
  nome: string;
  aviso?: string;
  excluir: () => Promise<{ erro: string }>;
}) {
  return (
    <section aria-label={titulo} className="rounded-xl border border-borda p-5">
      <h2 className="font-serif text-xl font-semibold text-titulo">{titulo}</h2>
      <p className="mb-4 mt-1 text-sm text-texto-suave">{explicacao}</p>
      <DialogoConfirmacao
        rotuloBotao="Excluir…"
        titulo={`Excluir “${nome}”?`}
        rotuloConfirmar="Excluir definitivamente"
        rotuloPendente="Excluindo…"
        aoConfirmar={async () => (await excluir()).erro}
      >
        {aviso && <p className="font-medium text-destaque">{aviso}</p>}
        <p className="text-texto-suave">Não dá para desfazer.</p>
      </DialogoConfirmacao>
    </section>
  );
}
