"use client";

import { useTheme } from "next-themes";
import { useEffect } from "react";

/**
 * Mantém <meta name="theme-color"> (barra do navegador no celular) na cor
 * do fundo do tema escolhido: noite no escuro, marfim no claro. Lê o token
 * --fundo do CSS, sem repetir a cor aqui. Não renderiza nada.
 */
export function CorDoTema() {
  const { resolvedTheme } = useTheme();

  useEffect(() => {
    const cor = getComputedStyle(document.documentElement)
      .getPropertyValue("--fundo")
      .trim();
    if (!cor) return;
    document
      .querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')
      .forEach((m) => {
        m.content = cor;
        m.removeAttribute("media");
      });
  }, [resolvedTheme]);

  return null;
}
