"use client";

import { useEffect, useRef, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";

const nada = () => () => {};
const MOVIMENTO_REDUZIDO = "(prefers-reduced-motion: reduce)";

function assinarMovimento(aviso: () => void) {
  const mq = window.matchMedia(MOVIMENTO_REDUZIDO);
  mq.addEventListener("change", aviso);
  return () => mq.removeEventListener("change", aviso);
}

/**
 * Barra de progresso de leitura (2px, dourada). Fica no espaço
 * #barra-leitura-slot, logo abaixo do header, e acompanha o header quando ele
 * compacta ou se esconde. Progresso do elemento `alvoId` via rAF, sem
 * setState por frame. Desligada com prefers-reduced-motion. Decorativa.
 */
export function BarraLeitura({ alvoId }: { alvoId: string }) {
  const montado = useSyncExternalStore(
    nada,
    () => true,
    () => false,
  );
  const reduzido = useSyncExternalStore(
    assinarMovimento,
    () => window.matchMedia(MOVIMENTO_REDUZIDO).matches,
    () => true,
  );
  const barra = useRef<HTMLDivElement>(null);
  const ativa = montado && !reduzido;

  useEffect(() => {
    if (!ativa) return;
    let frame = 0;
    const atualizar = () => {
      frame = 0;
      const alvo = document.getElementById(alvoId);
      const el = barra.current;
      if (!alvo || !el) return;
      const r = alvo.getBoundingClientRect();
      const percurso = r.height - window.innerHeight * 0.6;
      const p = percurso <= 0 ? 1 : Math.min(1, Math.max(0, -r.top / percurso));
      el.style.transform = `scaleX(${p.toFixed(4)})`;
    };
    const agendar = () => {
      if (!frame) frame = requestAnimationFrame(atualizar);
    };
    agendar();
    window.addEventListener("scroll", agendar, { passive: true });
    window.addEventListener("resize", agendar);
    return () => {
      window.removeEventListener("scroll", agendar);
      window.removeEventListener("resize", agendar);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [ativa, alvoId]);

  if (!ativa) return null;
  const slot = document.getElementById("barra-leitura-slot");
  if (!slot) return null;

  return createPortal(
    <div
      ref={barra}
      aria-hidden="true"
      className="h-[2px] origin-left scale-x-0 bg-dourado will-change-transform"
    />,
    slot,
  );
}
