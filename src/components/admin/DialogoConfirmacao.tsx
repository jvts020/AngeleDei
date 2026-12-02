"use client";

import {
  useEffect,
  useId,
  useRef,
  useState,
  useTransition,
  type ReactNode,
} from "react";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO } from "./estilos";

/**
 * Botão que abre um <dialog> nativo de confirmação (foco preso, Esc fecha,
 * "Cancelar" recebe o foco). `aoConfirmar` devolve uma mensagem de erro ou
 * nada (sucesso; a ação pode redirecionar).
 */
export function DialogoConfirmacao({
  rotuloBotao,
  titulo,
  children,
  rotuloConfirmar,
  rotuloPendente = "Aguarde…",
  aoAbrir,
  aoConfirmar,
}: {
  rotuloBotao: string;
  titulo: string;
  children: ReactNode;
  rotuloConfirmar: string;
  rotuloPendente?: string;
  aoAbrir?: () => void;
  aoConfirmar: () => Promise<string | void>;
}) {
  const ids = useId();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [erro, setErro] = useState("");
  const [pendente, iniciar] = useTransition();

  // Fecha ao sair da página: a ação costuma redirecionar (o close() abaixo
  // não roda) e o Next guarda a página anterior escondida; um <dialog>
  // modal aberto ali deixaria a página nova inerte.
  useEffect(() => {
    const d = dialogo.current;
    return () => d?.close();
  }, []);

  function abrir() {
    setErro("");
    dialogo.current?.showModal();
    aoAbrir?.();
  }

  function confirmar() {
    setErro("");
    iniciar(async () => {
      const falha = await aoConfirmar();
      if (falha) setErro(falha);
      else dialogo.current?.close();
    });
  }

  return (
    <>
      <button
        type="button"
        onClick={abrir}
        aria-haspopup="dialog"
        className={BOTAO_SECUNDARIO}
      >
        {rotuloBotao}
      </button>
      <dialog
        ref={dialogo}
        aria-labelledby={`${ids}-titulo`}
        aria-describedby={`${ids}-texto`}
        className="m-auto w-[min(92vw,440px)] rounded-xl border border-borda bg-superficie p-6 text-texto backdrop:bg-noite-escuro/60"
      >
        <h2
          id={`${ids}-titulo`}
          className="font-serif text-xl font-semibold text-titulo"
        >
          {titulo}
        </h2>
        <div
          id={`${ids}-texto`}
          className="mt-3 flex flex-col gap-2 text-sm leading-relaxed"
        >
          {children}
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
            className={BOTAO_PRIMARIO}
          >
            {pendente ? rotuloPendente : rotuloConfirmar}
          </button>
        </div>
      </dialog>
    </>
  );
}
