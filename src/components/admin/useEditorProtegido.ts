"use client";

import { useEffect, useRef } from "react";

/**
 * Comportamentos comuns dos editores do admin (histórias, catequeses):
 * - Ctrl+S / Cmd+S chama `salvar`;
 * - aviso ao sair com alterações não salvas: fechar/recarregar a aba
 *   (beforeunload) e clicar em links internos (a navegação do Next não
 *   dispara beforeunload).
 * Devolve uma ref para desligar o aviso antes de um redirecionamento próprio.
 */
export function useEditorProtegido(sujo: boolean, salvar: () => void) {
  const sujoRef = useRef(sujo);
  useEffect(() => {
    sujoRef.current = sujo;
  }, [sujo]);

  const salvarRef = useRef(salvar);
  useEffect(() => {
    salvarRef.current = salvar;
  }, [salvar]);

  useEffect(() => {
    function aoTeclar(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        salvarRef.current();
      }
    }
    function antesDeSair(e: BeforeUnloadEvent) {
      if (!sujoRef.current) return;
      e.preventDefault();
      e.returnValue = "";
    }
    function aoClicar(e: MouseEvent) {
      if (!sujoRef.current || e.defaultPrevented || e.button !== 0) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element).closest?.("a[href]");
      if (!(a instanceof HTMLAnchorElement) || a.target === "_blank") return;
      const url = new URL(a.href, location.href);
      if (url.origin !== location.origin || url.pathname === location.pathname)
        return;
      if (!window.confirm("Há alterações não salvas. Sair mesmo assim?")) {
        e.preventDefault();
        e.stopPropagation();
      }
    }
    window.addEventListener("keydown", aoTeclar);
    window.addEventListener("beforeunload", antesDeSair);
    document.addEventListener("click", aoClicar, true);
    return () => {
      window.removeEventListener("keydown", aoTeclar);
      window.removeEventListener("beforeunload", antesDeSair);
      document.removeEventListener("click", aoClicar, true);
    };
  }, []);

  return sujoRef;
}
