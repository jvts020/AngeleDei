"use client";

import { useEffect, useRef, useState } from "react";

const BOTAO =
  "flex h-11 w-11 items-center justify-center rounded-full border border-texto-suave/50 text-titulo transition-colors hover:border-destaque hover:text-destaque";

/** Compartilhar no WhatsApp e copiar o link da página atual. */
export function Compartilhar({ titulo }: { titulo: string }) {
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

  function whatsapp() {
    const texto = `${titulo} — ${window.location.href}`;
    window.open(
      `https://wa.me/?text=${encodeURIComponent(texto)}`,
      "_blank",
      "noopener,noreferrer",
    );
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(window.location.href);
      avisar("Link copiado.");
    } catch {
      avisar("Não foi possível copiar o link.");
    }
  }

  return (
    <div className="flex items-center gap-2.5">
      <button
        type="button"
        onClick={whatsapp}
        aria-label="Compartilhar no WhatsApp"
        className={BOTAO}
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
          <path d="M4 20l1.5-4A8 8 0 1 1 8 18.5z" />
        </svg>
      </button>
      <button
        type="button"
        onClick={copiar}
        aria-label="Copiar link"
        className={BOTAO}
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
          <path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1" />
        </svg>
      </button>
      <span
        role="status"
        aria-live="polite"
        className="text-sm text-texto-suave"
      >
        {aviso}
      </span>
    </div>
  );
}
