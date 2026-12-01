"use client";

import Link from "next/link";
import { useState, useTransition, type FormEvent } from "react";
import {
  salvarFesta,
  type DadosFesta,
  type ErrosFesta,
} from "@/lib/acoes/festas";
import { MESES, diaMesValido } from "@/lib/dados/tempo";
import { BOTAO_PRIMARIO, BOTAO_SECUNDARIO, CAMPO } from "../estilos";

/** Formulário de festa litúrgica: novo (id = null) e edição. */
export function FestaForm({
  id = null,
  inicial,
}: {
  id?: number | null;
  inicial: DadosFesta;
}) {
  const [v, setV] = useState(inicial);
  const [erros, setErros] = useState<ErrosFesta>({});
  const [pendente, iniciar] = useTransition();

  function alterar<K extends keyof DadosFesta>(campo: K, valor: DadosFesta[K]) {
    setV((atual) => ({ ...atual, [campo]: valor }));
    // Mudar o mês também pode corrigir um dia inválido (ex.: 31/04 → 31/05).
    setErros((e) => ({
      ...e,
      [campo]: undefined,
      ...(campo === "mes" ? { dia: undefined } : {}),
      geral: undefined,
    }));
  }

  // Aviso imediato de data inexistente (o servidor valida de novo).
  const dataInvalida =
    v.mes >= 1 && v.dia >= 1 && !diaMesValido(v.dia, v.mes)
      ? `Essa data não existe (${v.dia}/${String(v.mes).padStart(2, "0")}).`
      : "";
  const erroDia = erros.dia ?? dataInvalida;

  function enviar(e: FormEvent) {
    e.preventDefault();
    setErros({});
    iniciar(async () => {
      const r = await salvarFesta(id, v);
      setErros(r.erros);
      const primeiro = Object.keys(r.erros).find((k) => k !== "geral");
      if (primeiro) document.getElementById(`f-${primeiro}`)?.focus();
    });
  }

  return (
    <form onSubmit={enviar} noValidate className="flex flex-col gap-5">
      <div className="grid gap-5 sm:grid-cols-[120px_minmax(0,1fr)]">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-dia" className="text-sm font-semibold text-texto">
            Dia <span aria-hidden="true">*</span>
          </label>
          <input
            id="f-dia"
            type="number"
            inputMode="numeric"
            min={1}
            max={31}
            value={Number.isNaN(v.dia) ? "" : v.dia}
            onChange={(e) => alterar("dia", e.target.valueAsNumber)}
            aria-invalid={erroDia ? true : undefined}
            aria-describedby={erroDia ? "f-dia-erro" : undefined}
            className={`${CAMPO} h-11 tabular-nums`}
          />
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="f-mes" className="text-sm font-semibold text-texto">
            Mês <span aria-hidden="true">*</span>
          </label>
          <select
            id="f-mes"
            value={v.mes || ""}
            onChange={(e) => alterar("mes", Number(e.target.value))}
            aria-invalid={erros.mes ? true : undefined}
            aria-describedby={erros.mes ? "f-mes-erro" : undefined}
            className={`${CAMPO} h-11`}
          >
            <option value="" disabled>
              Escolha…
            </option>
            {MESES.map((nome, i) => (
              <option key={nome} value={i + 1}>
                {nome.charAt(0).toUpperCase() + nome.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>
      {erroDia && (
        <p
          id="f-dia-erro"
          role="alert"
          className="-mt-3 text-sm font-medium text-destaque"
        >
          {erroDia}
        </p>
      )}
      {erros.mes && (
        <p id="f-mes-erro" className="-mt-3 text-sm font-medium text-destaque">
          {erros.mes}
        </p>
      )}

      <div className="flex flex-col gap-1.5">
        <label htmlFor="f-titulo" className="text-sm font-semibold text-texto">
          Título <span aria-hidden="true">*</span>
        </label>
        <input
          id="f-titulo"
          value={v.titulo}
          maxLength={200}
          placeholder="Santos Anjos da Guarda"
          onChange={(e) => alterar("titulo", e.target.value)}
          aria-invalid={erros.titulo ? true : undefined}
          aria-describedby={erros.titulo ? "f-titulo-erro" : undefined}
          className={`${CAMPO} h-11`}
        />
        {erros.titulo && (
          <p id="f-titulo-erro" className="text-sm font-medium text-destaque">
            {erros.titulo}
          </p>
        )}
      </div>

      <div className="flex flex-col gap-1.5">
        <label
          htmlFor="f-descricao"
          className="text-sm font-semibold text-texto"
        >
          Descrição
        </label>
        <textarea
          id="f-descricao"
          rows={4}
          maxLength={2000}
          value={v.descricao}
          onChange={(e) => alterar("descricao", e.target.value)}
          aria-invalid={erros.descricao ? true : undefined}
          aria-describedby={erros.descricao ? "f-descricao-erro" : undefined}
          className={`${CAMPO} py-2`}
        />
        {erros.descricao && (
          <p
            id="f-descricao-erro"
            className="text-sm font-medium text-destaque"
          >
            {erros.descricao}
          </p>
        )}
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
          {pendente ? "Salvando…" : "Salvar festa"}
        </button>
        <Link href="/admin/festas" className={BOTAO_SECUNDARIO}>
          Cancelar
        </Link>
      </div>
    </form>
  );
}
