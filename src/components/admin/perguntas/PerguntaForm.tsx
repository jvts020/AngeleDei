"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import {
  salvarPergunta,
  type DadosPergunta,
  type ErrosPergunta,
} from "@/lib/acoes/perguntas";
import {
  CATEGORIAS_PERGUNTA,
  SECAO_PERGUNTA,
  type CategoriaPergunta,
} from "@/lib/perguntas-regras";
import { slugify } from "@/lib/slug";
import { EditorMarkdown } from "../EditorMarkdown";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO, CAMPO } from "../estilos";

/** Formulário de pergunta: nova (id = null) e edição. Sucesso volta à lista. */
export function PerguntaForm({
  id = null,
  inicial,
}: {
  id?: number | null;
  inicial: DadosPergunta;
}) {
  const [v, setV] = useState(inicial);
  const [slugManual, setSlugManual] = useState(id !== null);
  const [erros, setErros] = useState<ErrosPergunta>({});
  const [pendente, iniciar] = useTransition();

  function alterar<K extends keyof DadosPergunta>(
    campo: K,
    valor: DadosPergunta[K],
  ) {
    setV((atual) => {
      const novo = { ...atual, [campo]: valor };
      if (campo === "pergunta" && !slugManual)
        novo.slug = slugify(String(valor), 100);
      return novo;
    });
    setErros((e) => ({ ...e, [campo]: undefined, geral: undefined }));
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    setErros({});
    iniciar(async () => {
      const r = await salvarPergunta(id, v);
      setErros(r.erros);
      const primeiro = Object.keys(r.erros).find(
        (k) => k !== "geral" && k !== "resposta_md",
      );
      if (primeiro) document.getElementById(`p-${primeiro}`)?.focus();
    });
  }

  const erroDe = (campo: keyof ErrosPergunta) =>
    erros[campo] ? (
      <p id={`p-${campo}-erro`} className="text-sm font-medium text-destaque">
        {erros[campo]}
      </p>
    ) : null;
  const descrito = (campo: keyof ErrosPergunta) =>
    erros[campo] ? `p-${campo}-erro` : undefined;

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="p-pergunta"
          className="text-sm font-semibold text-texto"
        >
          Pergunta <span aria-hidden="true">*</span>
        </label>
        <input
          id="p-pergunta"
          value={v.pergunta}
          maxLength={200}
          onChange={(e) => alterar("pergunta", e.target.value)}
          aria-invalid={erros.pergunta ? true : undefined}
          aria-describedby={descrito("pergunta")}
          className={`${CAMPO} h-12 font-serif text-xl`}
        />
        {erroDe("pergunta")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="p-slug" className="text-sm font-semibold text-texto">
          Endereço (slug) <span aria-hidden="true">*</span>
        </label>
        <div className="flex items-center gap-1 text-sm text-texto-suave">
          <span aria-hidden="true" className="shrink-0 font-mono">
            /perguntas/
          </span>
          <input
            id="p-slug"
            value={v.slug}
            maxLength={100}
            onChange={(e) => {
              setSlugManual(true);
              alterar("slug", e.target.value);
            }}
            aria-invalid={erros.slug ? true : undefined}
            aria-describedby={descrito("slug")}
            className={`${CAMPO} h-11 min-w-0 flex-1 font-mono text-sm`}
          />
        </div>
        {erroDe("slug")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="p-categoria"
            className="text-sm font-semibold text-texto"
          >
            Categoria
          </label>
          <select
            id="p-categoria"
            value={v.categoria}
            onChange={(e) =>
              alterar("categoria", e.target.value as CategoriaPergunta)
            }
            aria-invalid={erros.categoria ? true : undefined}
            aria-describedby={descrito("categoria")}
            className={`${CAMPO} h-11`}
          >
            {CATEGORIAS_PERGUNTA.map((c) => (
              <option key={c} value={c}>
                {SECAO_PERGUNTA[c]}
              </option>
            ))}
          </select>
          {erroDe("categoria")}
        </div>
        <fieldset className="flex flex-col gap-1">
          <legend className="mb-1.5 text-sm font-semibold text-texto">
            Status
          </legend>
          <div className="flex gap-4">
            {(["rascunho", "publicado"] as const).map((s) => (
              <label
                key={s}
                className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-texto"
              >
                <input
                  type="radio"
                  name="status"
                  checked={v.status === s}
                  onChange={() => alterar("status", s)}
                  className="h-4 w-4 accent-destaque"
                />
                {s === "rascunho" ? "Rascunho" : "Publicado"}
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <EditorMarkdown
        rotulo="Resposta (Markdown) *"
        valor={v.resposta_md}
        onChange={(t) => alterar("resposta_md", t)}
        erro={erros.resposta_md}
        curto
      />

      <p role="alert" className="min-h-5 text-sm font-medium text-destaque">
        {erros.geral}
      </p>
      <div className="flex flex-wrap gap-2">
        <button
          type="submit"
          disabled={pendente}
          aria-busy={pendente}
          className={BOTAO_PRIMARIO}
        >
          {pendente ? "Salvando…" : "Salvar pergunta"}
        </button>
        <Link href="/admin/perguntas" className={BOTAO_SECUNDARIO}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
