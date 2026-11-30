"use client";

import { useEffect, useRef, useState, type RefObject } from "react";

const LIMITE_COMPACTO = 80; // px de scroll para compactar (todas as telas)
const LIMITE_ESCONDER = 120; // px de scroll a partir do qual pode esconder (celular)
const SUBIDA_PARA_MOSTRAR = 8; // px rolados para cima para reaparecer
const DESKTOP = "(min-width: 1024px)";

export type EstadoHeader = { compacto: boolean; oculto: boolean };

/**
 * Estado do header fixo conforme o scroll.
 * - compacto: depois de 80px, em todas as telas.
 * - oculto: só abaixo de 1024px; esconde ao descer depois de 120px e volta
 *   ao subir mais de 8px ou ao chegar no topo. Nunca esconde com o menu
 *   aberto ou com o foco dentro do header.
 * Listener passivo + requestAnimationFrame; posição e direção ficam em refs
 * e o setState só acontece quando compacto/oculto muda de fato.
 */
export function useScrollHeader(
  headerRef: RefObject<HTMLElement | null>,
  menuAberto: boolean,
): EstadoHeader {
  const [estado, setEstado] = useState<EstadoHeader>({
    compacto: false,
    oculto: false,
  });
  const atual = useRef(estado);
  const ultimoY = useRef(0);
  const subida = useRef(0);
  const frame = useRef<number | null>(null);
  const menuRef = useRef(menuAberto);

  useEffect(() => {
    const desktop = window.matchMedia(DESKTOP);

    function aplicar(proximo: EstadoHeader) {
      if (
        proximo.compacto !== atual.current.compacto ||
        proximo.oculto !== atual.current.oculto
      ) {
        atual.current = proximo;
        setEstado(proximo);
      }
    }

    function podeEsconder() {
      const header = headerRef.current;
      const focoDentro =
        header !== null && header.contains(document.activeElement);
      return !desktop.matches && !menuRef.current && !focoDentro;
    }

    function atualizar() {
      frame.current = null;
      const y = Math.max(0, window.scrollY);
      const delta = y - ultimoY.current;
      ultimoY.current = y;

      let oculto = atual.current.oculto;
      if (y <= 0 || !podeEsconder()) {
        oculto = false;
        subida.current = 0;
      } else if (delta > 0) {
        subida.current = 0;
        if (y > LIMITE_ESCONDER) oculto = true;
      } else if (delta < 0) {
        subida.current += -delta;
        if (subida.current > SUBIDA_PARA_MOSTRAR) oculto = false;
      }

      aplicar({ compacto: y > LIMITE_COMPACTO, oculto });
    }

    function agendar() {
      if (frame.current === null) {
        frame.current = requestAnimationFrame(atualizar);
      }
    }

    // Foco entrando no header (ex.: Tab) sempre o revela.
    function aoFocar() {
      aplicar({ ...atual.current, oculto: false });
    }

    ultimoY.current = Math.max(0, window.scrollY);
    agendar(); // estado inicial (a página pode abrir já rolada)
    window.addEventListener("scroll", agendar, { passive: true });
    desktop.addEventListener("change", agendar);
    const header = headerRef.current;
    header?.addEventListener("focusin", aoFocar);

    return () => {
      window.removeEventListener("scroll", agendar);
      desktop.removeEventListener("change", agendar);
      header?.removeEventListener("focusin", aoFocar);
      if (frame.current !== null) cancelAnimationFrame(frame.current);
    };
  }, [headerRef]);

  // Menu aberto: guarda na ref e revela o header no próximo frame.
  useEffect(() => {
    menuRef.current = menuAberto;
    if (!menuAberto) return;
    const id = requestAnimationFrame(() => {
      if (atual.current.oculto) {
        atual.current = { ...atual.current, oculto: false };
        setEstado(atual.current);
      }
    });
    return () => cancelAnimationFrame(id);
  }, [menuAberto]);

  return estado;
}
