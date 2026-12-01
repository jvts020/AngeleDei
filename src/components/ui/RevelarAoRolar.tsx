"use client";

import { useEffect } from "react";

/**
 * Revela [data-revelar] quando entram na tela (um IntersectionObserver para
 * a página toda). Não renderiza nada.
 *
 * Progressivo: o CSS só esconde os elementos depois que este efeito adiciona
 * .revelar-ativo no <html>. Sem JavaScript, tudo aparece normalmente. O que
 * já está na tela ao montar é marcado visível antes, para não piscar.
 */
export function RevelarAoRolar() {
  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    if (!("IntersectionObserver" in window)) return;

    const raiz = document.documentElement;
    const alvos = Array.from(
      document.querySelectorAll<HTMLElement>(
        "[data-revelar]:not([data-visivel])",
      ),
    );

    const alturaTela = window.innerHeight;
    const pendentes = alvos.filter((el) => {
      const r = el.getBoundingClientRect();
      const naTela = r.top < alturaTela && r.bottom > 0;
      if (naTela) el.setAttribute("data-visivel", "");
      return !naTela;
    });

    const observer = new IntersectionObserver(
      (entradas) => {
        for (const e of entradas) {
          if (e.isIntersecting) {
            e.target.setAttribute("data-visivel", "");
            observer.unobserve(e.target);
          }
        }
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.12 },
    );
    pendentes.forEach((el) => observer.observe(el));
    raiz.classList.add("revelar-ativo");

    return () => {
      observer.disconnect();
      raiz.classList.remove("revelar-ativo");
    };
  }, []);

  return null;
}
