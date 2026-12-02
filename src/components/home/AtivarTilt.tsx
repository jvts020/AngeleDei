"use client";

import { useEffect } from "react";

const TILT_MAX = 4; // graus

/**
 * Tilt 3D do hero: liga os listeners no elemento `alvoId` só quando o
 * navegador fica ocioso (requestIdleCallback), depois da primeira pintura.
 * Só com mouse/caneta (pointer: fine) e sem preferência por menos movimento.
 * Aplica o ângulo via CSS variables (--rx/--ry) em requestAnimationFrame,
 * sem setState. Não renderiza nada.
 */
export function AtivarTilt({ alvoId }: { alvoId: string }) {
  useEffect(() => {
    let desligar = () => {};

    const ligar = () => {
      const el = document.getElementById(alvoId);
      if (!el) return;
      const fino = window.matchMedia("(pointer: fine)");
      const reduzido = window.matchMedia("(prefers-reduced-motion: reduce)");
      let rect: DOMRect | null = null;
      let alvo = { rx: 0, ry: 0 };
      let frame: number | null = null;

      const agendar = () => {
        if (frame !== null) return;
        frame = requestAnimationFrame(() => {
          frame = null;
          el.style.setProperty("--rx", `${alvo.rx.toFixed(2)}deg`);
          el.style.setProperty("--ry", `${alvo.ry.toFixed(2)}deg`);
        });
      };
      const entrar = () => {
        rect = el.getBoundingClientRect();
      };
      const mover = (e: PointerEvent) => {
        if (e.pointerType === "touch" || !fino.matches || reduzido.matches)
          return;
        const r = rect ?? el.getBoundingClientRect();
        // -0,5..0,5 a partir do centro
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        alvo = { rx: -y * 2 * TILT_MAX, ry: x * 2 * TILT_MAX };
        agendar();
      };
      const sair = () => {
        rect = null;
        alvo = { rx: 0, ry: 0 };
        agendar();
      };

      el.addEventListener("pointerenter", entrar);
      el.addEventListener("pointermove", mover);
      el.addEventListener("pointerleave", sair);
      desligar = () => {
        el.removeEventListener("pointerenter", entrar);
        el.removeEventListener("pointermove", mover);
        el.removeEventListener("pointerleave", sair);
        if (frame !== null) cancelAnimationFrame(frame);
      };
    };

    // Safari não tem requestIdleCallback: cai para um setTimeout curto.
    if ("requestIdleCallback" in window) {
      const id = window.requestIdleCallback(ligar, { timeout: 2000 });
      return () => {
        window.cancelIdleCallback(id);
        desligar();
      };
    }
    const id = setTimeout(ligar, 200);
    return () => {
      clearTimeout(id);
      desligar();
    };
  }, [alvoId]);

  return null;
}
