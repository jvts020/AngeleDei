"use client";

import { situacaoQuaresma } from "@/lib/quaresma";
import { useHoje } from "./armazenamento";

/**
 * "Hoje é o dia 12 da Quaresma de São Miguel" ou "Começa em 15 de agosto".
 * Calculado no navegador (a página é estática); altura reservada para não
 * deslocar o conteúdo quando o texto aparece.
 */
export function DiaDaQuaresma() {
  const hoje = useHoje();
  const s = hoje ? situacaoQuaresma(hoje) : null;

  return (
    <p
      aria-live="polite"
      className="inline-flex min-h-11 items-center rounded-full border border-borda bg-superficie px-5 text-[15px] text-texto"
    >
      {!s ? (
        <span className="text-texto-suave">
          De 15 de agosto a 29 de setembro
        </span>
      ) : s.fase === "durante" ? (
        s.faltam === 0 ? (
          <span>
            <strong className="font-semibold text-destaque">
              Hoje é a festa de São Miguel!
            </strong>{" "}
            Último dia da Quaresma.
          </span>
        ) : (
          <span>
            <strong className="font-semibold text-destaque">
              Hoje é o dia {s.dia}
            </strong>{" "}
            · faltam {s.faltam} {s.faltam === 1 ? "dia" : "dias"} para a festa
          </span>
        )
      ) : (
        <span>
          Começa em{" "}
          <strong className="font-semibold text-destaque">15 de agosto</strong>{" "}
          · faltam {s.faltam} {s.faltam === 1 ? "dia" : "dias"}
        </span>
      )}
    </p>
  );
}
