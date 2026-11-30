"use client";

import Image from "next/image";
import { useEffect, useId, useRef, useState, useTransition } from "react";
import { buscarImagens, type ImagemSeletor } from "@/lib/acoes/imagens";
import { PASTAS } from "@/lib/imagens-config";
import { BOTAO_SECUNDARIO, CAMPO } from "../estilos";

export type ImagemEscolhida = Pick<ImagemSeletor, "id" | "url" | "alt">;

/**
 * Campo de formulário para escolher uma imagem do banco.
 * - `name`: gera <input type="hidden" name={name} value={id}> (vazio = sem imagem).
 * - `onChange`: recebe a imagem escolhida (ou null ao remover).
 * Usado nos formulários de santos, histórias, catequeses e coros.
 */
export function SeletorImagem({
  name,
  rotulo = "Imagem",
  inicial = null,
  onChange,
  pastaInicial = "",
}: {
  name?: string;
  rotulo?: string;
  inicial?: ImagemEscolhida | null;
  onChange?: (imagem: ImagemEscolhida | null) => void;
  pastaInicial?: string;
}) {
  const ids = useId();
  const dialogo = useRef<HTMLDialogElement>(null);
  const [escolhida, setEscolhida] = useState<ImagemEscolhida | null>(inicial);
  const [q, setQ] = useState("");
  const [pasta, setPasta] = useState(pastaInicial);
  const [lista, setLista] = useState<ImagemSeletor[]>([]);
  const [aberto, setAberto] = useState(false);
  const [carregando, iniciar] = useTransition();

  // Busca com espera de 300ms após digitar; só com o modal aberto.
  useEffect(() => {
    if (!aberto) return;
    const t = setTimeout(() => {
      iniciar(async () => setLista(await buscarImagens({ q, pasta })));
    }, 300);
    return () => clearTimeout(t);
  }, [aberto, q, pasta]);

  function abrir() {
    setAberto(true);
    dialogo.current?.showModal();
  }

  function fechar() {
    dialogo.current?.close();
  }

  function escolher(img: ImagemEscolhida | null) {
    setEscolhida(img);
    onChange?.(img);
    fechar();
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span id={`${ids}-rotulo`} className="text-sm font-semibold text-texto">
        {rotulo}
      </span>
      {name && <input type="hidden" name={name} value={escolhida?.id ?? ""} />}

      <div className="flex items-center gap-4 rounded-xl border border-borda bg-superficie p-3">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-superficie-alt">
          {escolhida && (
            <Image
              src={escolhida.url}
              alt={escolhida.alt}
              fill
              sizes="80px"
              className="object-cover"
            />
          )}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <p className="line-clamp-2 text-sm text-texto-suave">
            {escolhida ? escolhida.alt : "Nenhuma imagem escolhida."}
          </p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={abrir}
              aria-haspopup="dialog"
              aria-describedby={`${ids}-rotulo`}
              className={BOTAO_SECUNDARIO}
            >
              {escolhida ? "Trocar imagem" : "Escolher imagem"}
            </button>
            {escolhida && (
              <button
                type="button"
                onClick={() => escolher(null)}
                className="inline-flex min-h-11 items-center px-3 text-sm text-texto-suave hover:text-destaque"
              >
                Remover
              </button>
            )}
          </div>
        </div>
      </div>

      <dialog
        ref={dialogo}
        onClose={() => setAberto(false)}
        aria-labelledby={`${ids}-titulo`}
        className="m-auto max-h-[88vh] w-[min(94vw,880px)] rounded-xl border border-borda bg-superficie p-0 text-texto backdrop:bg-noite-escuro/60"
      >
        <div className="flex max-h-[88vh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-borda px-5 py-3">
            <h2
              id={`${ids}-titulo`}
              className="font-serif text-xl font-semibold text-titulo"
            >
              Escolher imagem
            </h2>
            <button
              type="button"
              onClick={fechar}
              aria-label="Fechar"
              className="flex h-11 w-11 items-center justify-center rounded-full text-titulo hover:bg-superficie-alt"
            >
              <svg
                aria-hidden="true"
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M6 6l12 12M18 6L6 18" />
              </svg>
            </button>
          </div>

          <div className="flex flex-wrap gap-3 border-b border-borda px-5 py-3">
            <label className="sr-only" htmlFor={`${ids}-q`}>
              Buscar por título ou texto alternativo
            </label>
            <input
              id={`${ids}-q`}
              type="search"
              placeholder="Buscar por título ou texto alternativo"
              value={q}
              onChange={(e) => setQ(e.target.value)}
              className={`${CAMPO} h-11 min-w-[200px] flex-1`}
            />
            <label className="sr-only" htmlFor={`${ids}-pasta`}>
              Pasta
            </label>
            <select
              id={`${ids}-pasta`}
              value={pasta}
              onChange={(e) => setPasta(e.target.value)}
              className={`${CAMPO} h-11 w-auto`}
            >
              <option value="">Todas as pastas</option>
              {PASTAS.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="overflow-y-auto px-5 py-4">
            <p
              role="status"
              aria-live="polite"
              className="mb-3 text-sm text-texto-suave"
            >
              {carregando
                ? "Buscando…"
                : lista.length === 0
                  ? "Nenhuma imagem encontrada."
                  : `${lista.length} imagens`}
            </p>
            <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {lista.map((img) => {
                const atual = escolhida?.id === img.id;
                return (
                  <li key={img.id}>
                    <button
                      type="button"
                      onClick={() =>
                        escolher({ id: img.id, url: img.url, alt: img.alt })
                      }
                      aria-pressed={atual}
                      className={`flex w-full flex-col overflow-hidden rounded-lg border text-left transition-colors hover:border-destaque focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-destaque ${
                        atual
                          ? "border-destaque ring-2 ring-destaque"
                          : "border-borda"
                      }`}
                    >
                      <span className="relative block aspect-square bg-superficie-alt">
                        <Image
                          src={img.url}
                          alt=""
                          fill
                          sizes="200px"
                          className="object-cover"
                        />
                      </span>
                      <span className="block truncate px-2 py-1.5 text-xs text-texto">
                        {img.titulo || img.alt}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </dialog>
    </div>
  );
}
