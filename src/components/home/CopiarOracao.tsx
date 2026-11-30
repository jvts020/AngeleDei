"use client";

import { useEffect, useRef, useState } from "react";

type Estado = "ocioso" | "copiada" | "erro";

// Botão discreto que copia a oração para a área de transferência.
export function CopiarOracao({ texto }: { texto: string }) {
  const [estado, setEstado] = useState<Estado>("ocioso");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(
    () => () => {
      if (timer.current) clearTimeout(timer.current);
    },
    [],
  );

  async function copiar() {
    try {
      await navigator.clipboard.writeText(texto);
      setEstado("copiada");
    } catch {
      setEstado("erro");
    }
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setEstado("ocioso"), 2000);
  }

  const rotulo =
    estado === "copiada"
      ? "Copiada"
      : estado === "erro"
        ? "Não foi possível copiar"
        : "Copiar oração";

  return (
    <>
      <button
        type="button"
        onClick={copiar}
        className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm md:px-4 font-medium text-texto-suave transition duration-200 hover:bg-titulo/5 hover:text-destaque active:scale-[0.98]"
      >
        <svg
          aria-hidden="true"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        >
          {estado === "copiada" ? (
            <path d="M5 12.5l4.5 4.5L19 7.5" />
          ) : (
            <>
              <rect x="8" y="8" width="12" height="12" rx="2" />
              <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
            </>
          )}
        </svg>
        {rotulo}
      </button>
      {/* Anuncia o resultado para leitores de tela. */}
      <span aria-live="polite" className="sr-only">
        {estado === "copiada"
          ? "Oração copiada"
          : estado === "erro"
            ? "Não foi possível copiar a oração"
            : ""}
      </span>
    </>
  );
}
