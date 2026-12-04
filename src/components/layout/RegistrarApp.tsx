"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

/** Registro único, depois do carregamento (não disputa banda com a página). */
let registro: Promise<ServiceWorkerRegistration | null> | null = null;

function registrar(): Promise<ServiceWorkerRegistration | null> {
  registro ??= new Promise<void>((ok) => {
    if (document.readyState === "complete") ok();
    else window.addEventListener("load", () => ok(), { once: true });
  })
    .then(() => navigator.serviceWorker.register("/sw.js"))
    .then(() => navigator.serviceWorker.ready)
    .catch(() => null);
  return registro;
}

/**
 * Registra o service worker (public/sw.js) e avisa cada página visitada,
 * para ela abrir também sem internet. As navegações internas do site não
 * passam pelo worker como página inteira; por isso o aviso. Na primeira
 * visita vão junto os arquivos de /_next/static já baixados.
 */
export function RegistrarApp() {
  const caminho = usePathname();

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let cancelado = false;
    void registrar().then((r) => {
      if (cancelado || !r?.active) return;
      const estaticos = performance
        .getEntriesByType("resource")
        .map((e) => e.name)
        .filter((n) => n.startsWith(`${location.origin}/_next/static/`));
      r.active.postMessage({ tipo: "guardar", pagina: caminho, estaticos });
    });
    return () => {
      cancelado = true;
    };
  }, [caminho]);

  return null;
}
