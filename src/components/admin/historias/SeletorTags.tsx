"use client";

import { useId, useState, type KeyboardEvent } from "react";
import { slugify } from "@/lib/slug";
import { CAMPO } from "../estilos";

export type TagEscolhida = { id?: number; nome: string };

/**
 * Multi-seleção de tags: marca/desmarca as existentes e cria novas pelo
 * campo de texto (Enter ou "Adicionar"). Novas vão sem id e são criadas ao salvar.
 */
export function SeletorTags({
  todas,
  valor,
  onChange,
}: {
  todas: { id: number; nome: string }[];
  valor: TagEscolhida[];
  onChange: (tags: TagEscolhida[]) => void;
}) {
  const ids = useId();
  const [nova, setNova] = useState("");
  const chave = (t: TagEscolhida) => slugify(t.nome, 40);
  const marcadas = new Set(valor.map(chave));

  function alternar(t: TagEscolhida) {
    onChange(
      marcadas.has(chave(t))
        ? valor.filter((v) => chave(v) !== chave(t))
        : [...valor, t],
    );
  }

  function adicionar() {
    const nome = nova.trim().replace(/\s+/g, " ").slice(0, 40);
    if (!slugify(nome, 40)) return;
    // Se já existe uma tag com o mesmo endereço, usa a existente.
    const existente = todas.find(
      (t) => slugify(t.nome, 40) === slugify(nome, 40),
    );
    const tag = existente ?? { nome };
    if (!marcadas.has(chave(tag))) onChange([...valor, tag]);
    setNova("");
  }

  function aoTeclar(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      adicionar();
    }
  }

  // Existentes + novas ainda não salvas, sem repetir.
  const opcoes: TagEscolhida[] = [
    ...todas,
    ...valor.filter((v) => !v.id && !todas.some((t) => chave(t) === chave(v))),
  ];

  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-1.5 text-sm font-semibold text-texto">Tags</legend>
      {opcoes.length > 0 ? (
        <ul className="flex flex-wrap gap-1.5">
          {opcoes.map((t) => {
            const ativa = marcadas.has(chave(t));
            return (
              <li key={chave(t)}>
                <button
                  type="button"
                  aria-pressed={ativa}
                  onClick={() => alternar(t)}
                  className={`inline-flex min-h-11 items-center gap-1 rounded-full border px-3 text-sm transition-colors ${
                    ativa
                      ? "border-destaque bg-destaque/10 font-semibold text-destaque"
                      : "border-borda text-texto-suave hover:border-destaque hover:text-destaque"
                  }`}
                >
                  {ativa && (
                    <svg
                      aria-hidden="true"
                      width="12"
                      height="12"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    >
                      <path d="M5 12.5l4.5 4.5L19 7.5" />
                    </svg>
                  )}
                  {t.nome}
                  {!t.id && <span className="text-xs font-normal">(nova)</span>}
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <p className="text-sm text-texto-suave">Nenhuma tag ainda.</p>
      )}
      <div className="flex gap-2">
        <label htmlFor={`${ids}-nova`} className="sr-only">
          Nova tag
        </label>
        <input
          id={`${ids}-nova`}
          value={nova}
          maxLength={40}
          placeholder="Nova tag"
          onChange={(e) => setNova(e.target.value)}
          onKeyDown={aoTeclar}
          className={`${CAMPO} h-11 min-w-0 flex-1 text-sm`}
        />
        <button
          type="button"
          onClick={adicionar}
          className="inline-flex min-h-11 shrink-0 items-center rounded-full border border-borda px-4 text-sm font-semibold text-titulo hover:border-destaque hover:text-destaque"
        >
          Adicionar
        </button>
      </div>
    </fieldset>
  );
}
