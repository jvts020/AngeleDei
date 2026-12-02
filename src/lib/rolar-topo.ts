import type { MouseEvent } from "react";

// Utilidades de cliente para voltar ao topo da página.

/** Rola até o topo (suave, salvo se o usuário pede menos movimento). */
export function rolarAoTopo() {
  const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top: 0, behavior: reduzir ? "auto" : "smooth" });
}

/**
 * onClick de links de navegação: se o destino é a página em que o usuário
 * já está (mesmo caminho, sem filtros na URL), rola até o topo em vez de
 * navegar. Ctrl/⌘/Shift/clique do meio seguem o comportamento normal.
 */
export function topoSeMesmaPagina(
  e: MouseEvent<HTMLAnchorElement>,
  href: string,
) {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return;
  const { pathname, search, hash } = window.location;
  if (pathname !== href || search) return;
  e.preventDefault();
  // Tira um #âncora (ex.: /coros#serafins) para o topo ficar "limpo".
  if (hash) history.replaceState(history.state, "", pathname);
  rolarAoTopo();
}
