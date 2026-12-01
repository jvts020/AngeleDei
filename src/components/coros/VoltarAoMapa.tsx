"use client";

import { useEffect, useState } from "react";

/**
 * Botão discreto "Voltar ao mapa" (só no celular): aparece depois que o
 * mapa (#mapa) sai da tela por cima, fixo acima da barra de atalhos.
 */
export function VoltarAoMapa() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    const mapa = document.getElementById("mapa");
    if (!mapa || !("IntersectionObserver" in window)) return;
    const observer = new IntersectionObserver(([e]) => {
      // Visível só quando o mapa já passou (está acima da tela).
      setVisivel(!e.isIntersecting && e.boundingClientRect.top < 0);
    });
    observer.observe(mapa);
    return () => observer.disconnect();
  }, []);

  return (
    <a
      href="#mapa"
      aria-hidden={visivel ? undefined : true}
      tabIndex={visivel ? undefined : -1}
      className={`fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] right-4 z-30 inline-flex min-h-11 items-center gap-1.5 rounded-full border border-borda bg-superficie/95 px-4 text-sm font-semibold text-titulo shadow-[0_8px_20px_-10px] shadow-noite-escuro/40 backdrop-blur transition-opacity duration-200 motion-reduce:transition-none md:hidden ${
        visivel ? "opacity-100" : "pointer-events-none opacity-0"
      }`}
    >
      <svg
        aria-hidden="true"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
      Voltar ao mapa
    </a>
  );
}
