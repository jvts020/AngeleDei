"use client";

import { useId, useMemo, useState } from "react";
import { Markdown } from "@/components/ui/Markdown";
import { contarPalavras, tempoDeLeitura } from "@/lib/historias-regras";
import { CAMPO } from "./estilos";

/** Campo de corpo em Markdown com abas "Escrever" / "Pré-visualizar". */
export function EditorMarkdown({
  rotulo = "Corpo (Markdown)",
  valor,
  onChange,
  erro,
  curto = false,
}: {
  rotulo?: string;
  valor: string;
  onChange: (valor: string) => void;
  erro?: string;
  /** Texto curto (ex.: descrição de coro): caixa mais baixa. */
  curto?: boolean;
}) {
  const altura = curto ? "min-h-[30vh]" : "min-h-[60vh]";
  const ids = useId();
  const [aba, setAba] = useState<"escrever" | "previa">("escrever");
  const palavras = useMemo(() => contarPalavras(valor), [valor]);
  const descrito = [erro ? `${ids}-erro` : "", `${ids}-dica`]
    .filter(Boolean)
    .join(" ");

  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <span id={`${ids}-rotulo`} className="text-sm font-semibold text-texto">
          {rotulo}
        </span>
        <div
          role="tablist"
          aria-labelledby={`${ids}-rotulo`}
          className="flex gap-1"
        >
          {(["escrever", "previa"] as const).map((a) => (
            <button
              key={a}
              type="button"
              role="tab"
              id={`${ids}-aba-${a}`}
              aria-selected={aba === a}
              aria-controls={`${ids}-painel-${a}`}
              onClick={() => setAba(a)}
              className={`min-h-11 rounded-full px-4 text-sm font-semibold transition-colors ${
                aba === a
                  ? "bg-titulo text-superficie"
                  : "text-texto-suave hover:bg-superficie-alt"
              }`}
            >
              {a === "escrever" ? "Escrever" : "Pré-visualizar"}
            </button>
          ))}
        </div>
      </div>

      <div
        id={`${ids}-painel-escrever`}
        role="tabpanel"
        aria-labelledby={`${ids}-aba-escrever`}
        hidden={aba !== "escrever"}
      >
        <label htmlFor={`${ids}-texto`} className="sr-only">
          {rotulo}
        </label>
        <textarea
          id={`${ids}-texto`}
          value={valor}
          onChange={(e) => onChange(e.target.value)}
          aria-invalid={erro ? true : undefined}
          aria-describedby={descrito}
          spellCheck
          className={`${CAMPO} ${altura} resize-y py-3 font-mono text-[15px] leading-relaxed`}
        />
      </div>
      <div
        id={`${ids}-painel-previa`}
        role="tabpanel"
        aria-labelledby={`${ids}-aba-previa`}
        hidden={aba !== "previa"}
        className={`${altura} rounded-lg border border-borda bg-superficie px-5 py-6 md:px-8`}
      >
        {valor.trim() ? (
          <Markdown compacto={curto}>{valor}</Markdown>
        ) : (
          <p className="text-sm text-texto-suave">
            Nada para pré-visualizar ainda.
          </p>
        )}
      </div>

      <p id={`${ids}-dica`} className="text-xs tabular-nums text-texto-suave">
        {palavras.toLocaleString("pt-BR")}{" "}
        {palavras === 1 ? "palavra" : "palavras"} · ~{tempoDeLeitura(valor)} min
        de leitura · ## título, &gt; citação, **negrito**, *itálico*, - lista,
        [link](https://…)
      </p>
      {erro && (
        <p id={`${ids}-erro`} className="text-sm font-medium text-destaque">
          {erro}
        </p>
      )}
    </div>
  );
}
