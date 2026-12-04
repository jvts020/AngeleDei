"use client";

import { useEffect, useState } from "react";

type Salva = { caminho: string; titulo: string };

const CACHE = /^angeledei-paginas-/;

/** Título da página a partir do <title> salvo, sem o " · AngeleDei". */
function tituloDe(html: string, caminho: string): string {
  if (caminho === "/") return "Início";
  const t = html.match(/<title>([^<]*)<\/title>/)?.[1];
  if (!t) return caminho;
  const el = document.createElement("textarea");
  el.innerHTML = t;
  return el.value.replace(/\s·\sAngeleDei$/, "");
}

/**
 * Lista das páginas salvas no aparelho (cache do service worker), em links
 * normais: sem internet, o worker entrega a cópia salva de cada uma.
 */
export function PaginasSalvas() {
  const [salvas, setSalvas] = useState<Salva[] | null>(null);

  useEffect(() => {
    let cancelado = false;
    (async () => {
      const lista: Salva[] = [];
      try {
        for (const nome of await caches.keys()) {
          if (!CACHE.test(nome)) continue;
          const cache = await caches.open(nome);
          for (const pedido of await cache.keys()) {
            const caminho = new URL(pedido.url).pathname;
            if (caminho === "/offline") continue;
            const resposta = await cache.match(pedido);
            const html = resposta ? await resposta.text() : "";
            lista.push({ caminho, titulo: tituloDe(html, caminho) });
          }
        }
      } catch {
        // Sem Cache API (navegador antigo ou modo privado).
      }
      lista.sort((a, b) => a.titulo.localeCompare(b.titulo, "pt-BR"));
      if (!cancelado) setSalvas(lista);
    })();
    return () => {
      cancelado = true;
    };
  }, []);

  if (salvas === null) return <div className="min-h-24" />;

  if (salvas.length === 0) {
    return (
      <p className="text-center text-[15px] text-texto-suave">
        Nenhuma página salva ainda. Quando a internet voltar, as páginas que
        você abrir ficam disponíveis aqui.
      </p>
    );
  }

  return (
    <nav aria-label="Páginas salvas neste aparelho">
      <h2 className="text-center text-xs font-semibold uppercase tracking-[2px] text-destaque">
        Salvas neste aparelho
      </h2>
      <ul className="mt-4 divide-y divide-borda rounded-xl border border-borda bg-superficie">
        {salvas.map((s) => (
          <li key={s.caminho}>
            {/* <a> comum: navegação completa, que o worker atende do cache. */}
            <a
              href={s.caminho}
              className="flex min-h-12 items-center justify-between gap-4 px-5 py-3 text-[15px] text-texto transition-colors hover:text-destaque"
            >
              {s.titulo}
              <span aria-hidden="true" className="text-destaque">
                →
              </span>
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}
