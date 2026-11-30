"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, useTransition } from "react";
import { excluirImagem, usosDaImagem } from "@/lib/acoes/imagens";
import type { UsosImagem } from "@/lib/admin/imagens";
import { BOTAO_SECUNDARIO } from "../estilos";

function descreverUsos(u: UsosImagem): string {
  const partes = [
    [u.santos, "santo", "santos"],
    [u.historias, "história", "histórias"],
    [u.catequeses, "catequese", "catequeses"],
    [u.coros, "coro", "coros"],
  ]
    .filter(([n]) => (n as number) > 0)
    .map(([n, um, varios]) => `${n} ${n === 1 ? um : varios}`);
  return partes.join(", ");
}

// Exclusão com confirmação em <dialog> nativo (foco preso, Esc fecha).
export function ExcluirImagem({
  id,
  nome,
  usos: usosIniciais,
}: {
  id: number;
  nome: string;
  usos: UsosImagem;
}) {
  const router = useRouter();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [usos, setUsos] = useState(usosIniciais);
  const [erro, setErro] = useState("");
  const [pendente, iniciar] = useTransition();

  function abrir() {
    setErro("");
    dialogo.current?.showModal();
    // Recontagem com dados frescos enquanto o diálogo está aberto.
    usosDaImagem(id).then((u) => u && setUsos(u));
  }

  function confirmar() {
    setErro("");
    iniciar(async () => {
      const r = await excluirImagem(id);
      if (r.ok) {
        dialogo.current?.close();
        router.push("/admin/imagens");
        router.refresh();
      } else {
        setErro(r.erro);
      }
    });
  }

  return (
    <section
      aria-labelledby="excluir-titulo"
      className="rounded-xl border border-borda p-5"
    >
      <h2
        id="excluir-titulo"
        className="font-serif text-xl font-semibold text-titulo"
      >
        Excluir imagem
      </h2>
      <p className="mt-1 text-sm text-texto-suave">
        Remove o registro e o arquivo do Storage. Não pode ser desfeito.
      </p>
      <button
        type="button"
        onClick={abrir}
        className={`${BOTAO_SECUNDARIO} mt-4`}
      >
        Excluir…
      </button>

      <dialog
        ref={dialogo}
        aria-labelledby="dlg-excluir-titulo"
        aria-describedby="dlg-excluir-texto"
        className="m-auto w-[min(92vw,440px)] rounded-xl border border-borda bg-superficie p-6 text-texto backdrop:bg-noite-escuro/60"
      >
        <h3
          id="dlg-excluir-titulo"
          className="font-serif text-xl font-semibold text-titulo"
        >
          Excluir “{nome}”?
        </h3>
        <div
          id="dlg-excluir-texto"
          className="mt-3 flex flex-col gap-2 text-sm leading-relaxed"
        >
          {usos.total > 0 ? (
            <p className="font-medium text-destaque">
              Usada em {usos.total} {usos.total === 1 ? "lugar" : "lugares"}:{" "}
              {descreverUsos(usos)}. Esses itens ficarão sem imagem.
            </p>
          ) : (
            <p className="text-texto-suave">
              Esta imagem não é usada em nenhum lugar.
            </p>
          )}
          <p className="text-texto-suave">
            O arquivo será apagado do Storage. Não dá para desfazer.
          </p>
        </div>
        {erro && (
          <p role="alert" className="mt-3 text-sm font-medium text-destaque">
            {erro}
          </p>
        )}
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <button
            type="button"
            autoFocus
            onClick={() => dialogo.current?.close()}
            disabled={pendente}
            className={BOTAO_SECUNDARIO}
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={confirmar}
            disabled={pendente}
            aria-busy={pendente}
            className="inline-flex min-h-11 items-center justify-center rounded-full bg-titulo px-5 text-sm font-semibold text-superficie transition-colors hover:bg-titulo/90 disabled:opacity-70"
          >
            {pendente ? "Excluindo…" : "Excluir definitivamente"}
          </button>
        </div>
      </dialog>
    </section>
  );
}
