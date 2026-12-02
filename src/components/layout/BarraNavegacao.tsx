"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";

const ATRASO_MS = 150; // navegações mais rápidas que isto não mostram a barra
const LIMITE_MS = 12_000; // segurança: some se a navegação nunca concluir

type Fase = "oculta" | "carregando" | "concluindo" | "sumindo";

/** Link interno para outra página (não âncora, nova aba ou download)? */
function navegaParaOutraPagina(e: MouseEvent): boolean {
  if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey)
    return false;
  const a = (e.target as Element)?.closest?.("a[href]");
  if (!(a instanceof HTMLAnchorElement)) return false;
  if (a.target && a.target !== "_self") return false;
  if (a.hasAttribute("download")) return false;
  const destino = new URL(a.href, window.location.href);
  if (destino.origin !== window.location.origin) return false;
  // Mesma página (âncora, filtro ou "voltar ao topo"): não é navegação.
  return destino.pathname !== window.location.pathname;
}

/**
 * Barra de progresso de navegação: 2px, dourada, logo abaixo do header (ou
 * no topo, se o header estiver escondido). Começa no clique de um link
 * interno e só aparece se a navegação passar de 150ms; conclui quando o
 * pathname muda. Sem dependências: um listener de clique + usePathname.
 */
export function BarraNavegacao() {
  const pathname = usePathname();
  const [fase, setFase] = useState<Fase>("oculta");
  const [topo, setTopo] = useState(0);
  const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
  const iniciada = useRef(false);

  const limpar = () => {
    timers.current.forEach(clearTimeout);
    timers.current = [];
  };

  useEffect(() => {
    function aoClicar(e: MouseEvent) {
      if (!navegaParaOutraPagina(e)) return;
      limpar();
      iniciada.current = true;
      timers.current.push(
        setTimeout(() => {
          // Logo abaixo do header visível (ele pode estar compacto ou oculto).
          const header = document.querySelector("body header");
          const fundo = header?.getBoundingClientRect().bottom ?? 0;
          setTopo(Math.max(0, Math.round(fundo)));
          setFase("carregando");
        }, ATRASO_MS),
        setTimeout(() => {
          iniciada.current = false;
          setFase("oculta");
        }, LIMITE_MS),
      );
    }
    document.addEventListener("click", aoClicar);
    return () => {
      document.removeEventListener("click", aoClicar);
      limpar();
    };
  }, []);

  // Pathname mudou: a navegação terminou. Completa a barra, depois some.
  useEffect(() => {
    if (!iniciada.current) return;
    iniciada.current = false;
    limpar();
    setFase((f) => (f === "oculta" ? f : "concluindo"));
    timers.current.push(
      setTimeout(() => setFase((f) => (f === "oculta" ? f : "sumindo")), 220),
      setTimeout(() => setFase("oculta"), 560),
    );
  }, [pathname]);

  const visivel = fase === "carregando" || fase === "concluindo";
  const escala =
    fase === "oculta"
      ? "scale-x-0 transition-none"
      : fase === "carregando"
        ? "scale-x-[0.85] transition-transform duration-[8000ms] ease-out motion-reduce:scale-x-50 motion-reduce:transition-none"
        : "scale-x-100 transition-transform duration-200 ease-out motion-reduce:transition-none";

  return (
    <div
      aria-hidden="true"
      data-barra-navegacao=""
      style={{ top: topo }}
      className={`pointer-events-none fixed inset-x-0 z-[60] h-0.5 transition-opacity duration-300 ${
        visivel ? "opacity-100" : "opacity-0"
      }`}
    >
      <div className={`h-full origin-left bg-dourado ${escala}`} />
    </div>
  );
}
