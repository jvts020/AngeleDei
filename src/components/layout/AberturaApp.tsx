"use client";

import { useEffect } from "react";

/** Tempo mínimo da abertura, para a animação das asas não piscar. */
const MINIMO_MS = 1600;

/**
 * Abertura animada do app instalado: as asas se desenham, o nome aparece e
 * uma linha dourada corre enquanto a página carrega. Só aparece com o site
 * aberto como app (display-mode: standalone, em globals.css); no navegador
 * comum fica escondida e não atrasa nada. Sai quando a página hidrata
 * (data-app-pronto no <html>), respeitando um tempo mínimo; se o JS falhar,
 * o CSS a tira sozinho depois de alguns segundos.
 */
export function AberturaApp() {
  useEffect(() => {
    const espera = Math.max(0, MINIMO_MS - performance.now());
    const t = window.setTimeout(() => {
      document.documentElement.setAttribute("data-app-pronto", "");
    }, espera);
    return () => window.clearTimeout(t);
  }, []);

  return (
    <div aria-hidden="true" className="abertura-app">
      <div className="abertura-halo" />
      <svg
        width="96"
        height="96"
        viewBox="0 0 34 34"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="abertura-asas text-dourado"
      >
        <path
          pathLength={1}
          className="abertura-traco [--d:0ms]"
          d="M17 4v26"
        />
        <path
          pathLength={1}
          className="abertura-traco [--d:250ms]"
          d="M10 11h14"
        />
        <path
          pathLength={1}
          className="abertura-traco [--d:400ms]"
          d="M17 11c-6-6-13-5-15 1 5-1 9 1 15 6"
        />
        <path
          pathLength={1}
          className="abertura-traco [--d:400ms]"
          d="M17 11c6-6 13-5 15 1-5-1-9 1-15 6"
        />
      </svg>
      <p className="abertura-nome font-serif text-[30px] font-semibold tracking-[0.5px] text-rodape-titulo">
        AngeleDei
      </p>
      <div className="abertura-carregando">
        <span />
      </div>
    </div>
  );
}
