"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

/**
 * Depois de navegar por um link, move o foco para o <main> (#conteudo,
 * tabindex -1, sem anel). O Next 16 deixa o foco no link clicado: ao usar o
 * teclado na página nova (ex.: rolar com espaço), o link do menu passava a
 * mostrar o anel de :focus-visible. Para leitores de tela, a leitura também
 * passa a começar pelo conteúdo novo. Não renderiza nada.
 */
export function FocoAoNavegar() {
  const pathname = usePathname();
  const primeira = useRef(true);

  useEffect(() => {
    if (primeira.current) {
      primeira.current = false;
      return;
    }
    // Só quando o foco ficou num link (o clicado); não rouba o foco de
    // campos ou de outros controles.
    if (!(document.activeElement instanceof HTMLAnchorElement)) return;
    document.getElementById("conteudo")?.focus({ preventScroll: true });
  }, [pathname]);

  return null;
}
