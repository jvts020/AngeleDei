"use client";

import { useEffect, useId, useRef, useState } from "react";
import { LEMBRETE, linkGoogleAgenda } from "@/lib/quaresma";

const OPCAO =
  "flex min-h-12 items-center gap-3 rounded-lg px-4 text-left text-[15px] text-texto transition-colors hover:bg-superficie-alt hover:text-destaque";

/**
 * "Adicionar lembrete": abre as opções de calendário (Google Agenda ou o
 * arquivo .ics para iPhone, Outlook e outros). O lembrete cai em 12/8,
 * três dias antes do início, e se repete todo ano.
 */
export function BotaoLembrete({
  url,
  alinhar = "centro",
}: {
  /** Endereço absoluto da página (vai na descrição do evento). */
  url: string;
  alinhar?: "centro" | "esquerda";
}) {
  const [aberto, setAberto] = useState(false);
  const raiz = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);
  const id = useId();

  // Fecha com Esc (devolvendo o foco ao botão) e com clique fora.
  useEffect(() => {
    if (!aberto) return;
    const tecla = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setAberto(false);
        botao.current?.focus();
      }
    };
    const clique = (e: PointerEvent) => {
      if (!raiz.current?.contains(e.target as Node)) setAberto(false);
    };
    document.addEventListener("keydown", tecla);
    document.addEventListener("pointerdown", clique);
    return () => {
      document.removeEventListener("keydown", tecla);
      document.removeEventListener("pointerdown", clique);
    };
  }, [aberto]);

  return (
    <div ref={raiz} className="relative inline-block">
      <button
        ref={botao}
        type="button"
        aria-expanded={aberto}
        aria-controls={id}
        onClick={() => setAberto((v) => !v)}
        className="inline-flex min-h-12 items-center gap-2.5 rounded-full bg-dourado px-7 text-[15px] font-semibold text-sobre-dourado transition duration-200 ease-out hover:shadow-[0_10px_24px_-10px] hover:shadow-dourado hover:brightness-105 active:scale-[0.98]"
      >
        <svg
          aria-hidden="true"
          width="18"
          height="18"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          <path d="M6 8a6 6 0 0 1 12 0c0 7 3 9 3 9H3s3-2 3-9" />
          <path d="M10.3 21a1.94 1.94 0 0 0 3.4 0" />
        </svg>
        Adicionar lembrete
      </button>

      <div
        id={id}
        hidden={!aberto}
        className={`absolute top-full z-20 mt-2 w-[min(20rem,calc(100vw-2.5rem))] rounded-xl border border-borda bg-superficie p-2 text-left shadow-[0_18px_40px_-18px_rgba(0,0,0,0.45)] ${
          alinhar === "centro" ? "left-1/2 -translate-x-1/2" : "left-0"
        }`}
      >
        <p className="px-4 pb-1 pt-2 text-sm leading-snug text-texto-suave">
          Aviso em {LEMBRETE.dia} de agosto, três dias antes de começar. Repete
          todo ano.
        </p>
        <a
          href={linkGoogleAgenda(url)}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => setAberto(false)}
          className={OPCAO}
        >
          Google Agenda
          <span className="sr-only"> (abre em nova aba)</span>
        </a>
        <a
          href={LEMBRETE.arquivo}
          download
          onClick={() => setAberto(false)}
          className={OPCAO}
        >
          iPhone, Outlook e outros (.ics)
        </a>
      </div>
    </div>
  );
}
