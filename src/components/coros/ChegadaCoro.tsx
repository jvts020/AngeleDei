"use client";

import { useEffect } from "react";

/**
 * Destaque de chegada em /coros: ao abrir com #slug (vindo da home) ou ao
 * clicar num atalho do mapa, marca a seção com data-chegada — o CSS desenha
 * um anel dourado no arco e um fio sob o título. Não renderiza nada.
 */
export function ChegadaCoro() {
  useEffect(() => {
    function destacar() {
      document
        .querySelectorAll("[data-chegada]")
        .forEach((e) => e.removeAttribute("data-chegada"));
      const id = decodeURIComponent(location.hash.slice(1));
      const alvo = id ? document.getElementById(id) : null;
      if (alvo?.classList.contains("coro-secao")) {
        alvo.setAttribute("data-chegada", "");
      }
    }
    destacar();
    window.addEventListener("hashchange", destacar);
    return () => window.removeEventListener("hashchange", destacar);
  }, []);

  return null;
}
