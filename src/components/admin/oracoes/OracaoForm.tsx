"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import {
  salvarOracao,
  type DadosOracao,
  type ErrosOracao,
} from "@/lib/acoes/oracoes";
import {
  CATEGORIAS_ORACAO,
  INFO_CATEGORIA,
  type CategoriaOracao,
} from "@/lib/oracoes-regras";
import { slugify } from "@/lib/slug";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO, CAMPO } from "../estilos";

/** Formulário de oração: novo (id = null) e edição. Sucesso volta à lista. */
export function OracaoForm({
  id = null,
  inicial,
  outras,
}: {
  id?: number | null;
  inicial: DadosOracao;
  /** Demais orações, para "Versão em outra língua". */
  outras: { slug: string; titulo: string }[];
}) {
  const [v, setV] = useState(inicial);
  const [slugManual, setSlugManual] = useState(id !== null);
  const [erros, setErros] = useState<ErrosOracao>({});
  const [pendente, iniciar] = useTransition();

  function alterar<K extends keyof DadosOracao>(
    campo: K,
    valor: DadosOracao[K],
  ) {
    setV((atual) => {
      const novo = { ...atual, [campo]: valor };
      if (campo === "titulo" && !slugManual)
        novo.slug = slugify(String(valor), 100);
      return novo;
    });
    setErros((e) => ({ ...e, [campo]: undefined, geral: undefined }));
  }

  function enviar(e: FormEvent) {
    e.preventDefault();
    setErros({});
    iniciar(async () => {
      const r = await salvarOracao(id, v);
      setErros(r.erros);
      const primeiro = Object.keys(r.erros).find((k) => k !== "geral");
      if (primeiro) document.getElementById(`o-${primeiro}`)?.focus();
    });
  }

  const erroDe = (campo: keyof ErrosOracao) =>
    erros[campo] ? (
      <p id={`o-${campo}-erro`} className="text-sm font-medium text-destaque">
        {erros[campo]}
      </p>
    ) : null;
  const descrito = (campo: keyof ErrosOracao, dica?: string) =>
    [erros[campo] ? `o-${campo}-erro` : "", dica ?? ""]
      .filter(Boolean)
      .join(" ") || undefined;

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      <div className="flex flex-col gap-1.5">
        <label htmlFor="o-titulo" className="text-sm font-semibold text-texto">
          Título <span aria-hidden="true">*</span>
        </label>
        <input
          id="o-titulo"
          value={v.titulo}
          maxLength={200}
          onChange={(e) => alterar("titulo", e.target.value)}
          aria-invalid={erros.titulo ? true : undefined}
          aria-describedby={descrito("titulo")}
          className={`${CAMPO} h-12 font-serif text-xl`}
        />
        {erroDe("titulo")}
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="o-slug" className="text-sm font-semibold text-texto">
          Endereço (slug) <span aria-hidden="true">*</span>
        </label>
        <div className="flex items-center gap-1 text-sm text-texto-suave">
          <span aria-hidden="true" className="shrink-0 font-mono">
            /oracoes/
          </span>
          <input
            id="o-slug"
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

      <div className="flex flex-col gap-1.5">
        <label htmlFor="o-texto" className="text-sm font-semibold text-texto">
          Texto <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="o-texto"
          rows={10}
          maxLength={10000}
          value={v.texto}
          onChange={(e) => alterar("texto", e.target.value)}
          aria-invalid={erros.texto ? true : undefined}
          aria-describedby={descrito("texto", "o-texto-dica")}
          className={`${CAMPO} py-3 font-serif text-lg leading-relaxed`}
        />
        <p id="o-texto-dica" className="text-xs text-texto-suave">
          As quebras de linha são mantidas no site, como no texto acima.
        </p>
        {erroDe("texto")}
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="o-categoria"
            className="text-sm font-semibold text-texto"
          >
            Categoria
          </label>
          <select
            id="o-categoria"
            value={v.categoria}
            onChange={(e) =>
              alterar("categoria", e.target.value as CategoriaOracao | "")
            }
            aria-invalid={erros.categoria ? true : undefined}
            aria-describedby={descrito("categoria", "o-categoria-dica")}
            className={`${CAMPO} h-11`}
          >
            <option value="">Sem categoria (Outras orações)</option>
            {CATEGORIAS_ORACAO.map((c) => (
              <option key={c} value={c}>
                {INFO_CATEGORIA[c].secao}
              </option>
            ))}
          </select>
          <p id="o-categoria-dica" className="text-xs text-texto-suave">
            Define a seção em /oracoes e a lição indicada na página.
          </p>
          {erroDe("categoria")}
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="o-origem"
            className="text-sm font-semibold text-texto"
          >
            Origem
          </label>
          <input
            id="o-origem"
            value={v.origem}
            maxLength={200}
            placeholder="Oração tradicional"
            onChange={(e) => alterar("origem", e.target.value)}
            aria-invalid={erros.origem ? true : undefined}
            aria-describedby={descrito("origem")}
            className={`${CAMPO} h-11`}
          />
          {erroDe("origem")}
        </div>
        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="o-par_slug"
            className="text-sm font-semibold text-texto"
          >
            Versão em outra língua
          </label>
          <select
            id="o-par_slug"
            value={v.par_slug}
            onChange={(e) => alterar("par_slug", e.target.value)}
            aria-invalid={erros.par_slug ? true : undefined}
            aria-describedby={descrito("par_slug", "o-par_slug-dica")}
            className={`${CAMPO} h-11`}
          >
            <option value="">Nenhuma</option>
            {outras.map((o) => (
              <option key={o.slug} value={o.slug}>
                {o.titulo}
              </option>
            ))}
          </select>
          <p id="o-par_slug-dica" className="text-xs text-texto-suave">
            A mesma oração em latim ou em português. A outra recebe este par
            automaticamente, se ainda não tiver um.
          </p>
          {erroDe("par_slug")}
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
          {pendente ? "Salvando…" : "Salvar oração"}
        </button>
        <Link href="/admin/oracoes" className={BOTAO_SECUNDARIO}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
