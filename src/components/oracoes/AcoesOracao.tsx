"use client";

import { useEffect, useRef, useState } from "react";

// Pílula com borda, ícone + texto visível, alvo de 44px (como Compartilhar).
const BOTAO =
  "inline-flex min-h-11 items-center gap-2 rounded-full border border-texto-suave/50 px-4 text-sm font-medium text-titulo transition-colors hover:border-destaque hover:text-destaque active:scale-[0.98] motion-reduce:transition-none";

const ICONE = {
  "aria-hidden": true,
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.8,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/**
 * Ações da página de uma oração: copiar o texto, compartilhar no WhatsApp
 * (título + texto + link) e copiar o link.
 */
export function AcoesOracao({
  titulo,
  texto,
}: {
  /** Título da oração (vai no WhatsApp). */
  titulo: string;
  /** Texto completo para copiar (ver textoParaCopiar). */
  texto: string;
}) {
  const [aviso, setAviso] = useState("");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  function avisar(msg: string) {
    setAviso(msg);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAviso(""), 2500);
  }

  async function copiar(conteudo: string, ok: string, falha: string) {
    try {
      await navigator.clipboard.writeText(conteudo);
      avisar(ok);
    } catch {
      avisar(falha);
    }
  }

  function whatsapp() {
    // O texto já começa pelo título (textoParaCopiar); só acrescenta o link.
    const mensagem = `${texto.startsWith(titulo) ? texto : `${titulo}\n\n${texto}`}\n\n${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(mensagem)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex flex-wrap justify-center gap-2.5">
        <button
          type="button"
          onClick={() =>
            copiar(
              texto,
              "Oração copiada.",
              "Não foi possível copiar a oração.",
            )
          }
          className={BOTAO}
        >
          <svg {...ICONE}>
            <rect x="8" y="8" width="12" height="12" rx="2" />
            <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
          </svg>
          Copiar oração
        </button>
        <button type="button" onClick={whatsapp} className={BOTAO}>
          <svg {...ICONE}>
            <path d="M4 20l1.5-4A8 8 0 1 1 8 18.5z" />
          </svg>
          Compartilhar no WhatsApp
        </button>
        <button
          type="button"
          onClick={() =>
            copiar(
              window.location.href,
              "Link copiado.",
              "Não foi possível copiar o link.",
            )
          }
          className={BOTAO}
        >
          <svg {...ICONE}>
            <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />
          </svg>
          Copiar link
        </button>
      </div>
      <span
        role="status"
        aria-live="polite"
        className="min-h-5 text-sm text-texto-suave"
      >
        {aviso}
      </span>
    </div>
  );
}
