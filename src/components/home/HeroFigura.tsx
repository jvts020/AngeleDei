"use client";

import { useEffect, useRef, type PointerEvent, type ReactNode } from "react";

const TILT_MAX = 4; // graus

// Envolve a imagem do hero (renderizada no servidor e passada como children)
// com brilho, tilt 3D e reflexo. Estilos e keyframes em globals.css (.hero-*).
export function HeroFigura({ children }: { children: ReactNode }) {
  const tiltRef = useRef<HTMLDivElement>(null);
  const rectRef = useRef<DOMRect | null>(null);
  const alvoRef = useRef({ rx: 0, ry: 0 });
  const frameRef = useRef<number | null>(null);

  useEffect(
    () => () => {
      if (frameRef.current !== null) cancelAnimationFrame(frameRef.current);
    },
    [],
  );

  // Tilt só com mouse/caneta (pointer: fine) e sem preferência por menos movimento.
  function tiltAtivo() {
    return (
      window.matchMedia("(pointer: fine)").matches &&
      !window.matchMedia("(prefers-reduced-motion: reduce)").matches
    );
  }

  // Aplica o alvo no próximo frame, via CSS variables (sem setState).
  function agendar() {
    if (frameRef.current !== null) return;
    frameRef.current = requestAnimationFrame(() => {
      frameRef.current = null;
      const el = tiltRef.current;
      if (!el) return;
      el.style.setProperty("--rx", `${alvoRef.current.rx.toFixed(2)}deg`);
      el.style.setProperty("--ry", `${alvoRef.current.ry.toFixed(2)}deg`);
    });
  }

  function onPointerEnter() {
    rectRef.current = tiltRef.current?.getBoundingClientRect() ?? null;
  }

  function onPointerMove(e: PointerEvent<HTMLDivElement>) {
    if (e.pointerType === "touch" || !tiltAtivo()) return;
    const rect = rectRef.current ?? tiltRef.current?.getBoundingClientRect();
    if (!rect) return;
    // -0,5..0,5 a partir do centro
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    alvoRef.current = { rx: -y * 2 * TILT_MAX, ry: x * 2 * TILT_MAX };
    agendar();
  }

  function onPointerLeave() {
    rectRef.current = null;
    alvoRef.current = { rx: 0, ry: 0 };
    agendar();
  }

  return (
    <div className="hero-perspectiva relative">
      <div aria-hidden="true" className="hero-brilho" />
      <div
        ref={tiltRef}
        onPointerEnter={onPointerEnter}
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
        className="hero-tilt relative overflow-hidden rounded-[180px_180px_12px_12px] md:rounded-[220px_220px_12px_12px]"
      >
        {children}
        <span aria-hidden="true" className="hero-reflexo" />
      </div>
    </div>
  );
}
