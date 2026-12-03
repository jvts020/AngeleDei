"use client";

import { useEffect, useState } from "react";
import { rolarAoTopo } from "@/lib/rolar-topo";

/**
 * Botão "Voltar ao topo" de todas as páginas públicas: aparece depois que o
 * usuário rola um pouco mais de uma tela. No celular fica acima da barra de
 * atalhos (BottomNav).
 */
export function BotaoTopo() {
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    let quadro = 0;
    const medir = () => {
      quadro = 0;
      setVisivel(window.scrollY > window.innerHeight * 1.2);
    };
    const aoRolar = () => {
      if (!quadro) quadro = requestAnimationFrame(medir);
    };
    medir();
    window.addEventListener("scroll", aoRolar, { passive: true });
    return () => {
      window.removeEventListener("scroll", aoRolar);
      cancelAnimationFrame(quadro);
    };
  }, []);

  return (
    <button
      type="button"
      onClick={rolarAoTopo}
      data-botao-topo=""
      aria-label="Voltar ao topo"
      title="Voltar ao topo"
      aria-hidden={visivel ? undefined : true}
      tabIndex={visivel ? undefined : -1}
      className={`fixed bottom-[calc(4rem+env(safe-area-inset-bottom))] right-4 z-30 flex h-11 w-11 items-center justify-center rounded-full border border-borda bg-superficie/95 text-titulo shadow-[0_8px_20px_-10px] shadow-noite-escuro/40 backdrop-blur transition duration-200 hover:border-destaque hover:text-destaque active:scale-95 motion-reduce:transition-none md:bottom-8 md:right-8 md:h-12 md:w-12 ${
        visivel
          ? "opacity-100 motion-safe:translate-y-0"
          : "pointer-events-none opacity-0 motion-safe:translate-y-2"
      }`}
    >
      <svg
        aria-hidden="true"
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
    </button>
  );
}
