"use client";

import { useMemo } from "react";
import { diferencaDias } from "@/lib/dados/tempo";
import { FIM, INICIO, situacaoQuaresma } from "@/lib/quaresma";
import { CHAVE_DIAS, lerJson, useArmazenado, useHoje } from "./armazenamento";

// Total fixo (15/8 a 29/9 = 46 dias, igual em todo ano): a faixa já sai
// completa no HTML estático e só ganha cor depois de hidratar, sem pular.
const TOTAL =
  diferencaDias({ ano: 2026, ...INICIO }, { ano: 2026, ...FIM }) + 1;

/**
 * Os 46 dias da Quaresma de São Miguel numa faixa: dourado nos dias em que
 * a pessoa rezou (orações do dia ou Coroinha) neste aparelho, contorno no dia de hoje.
 */
export function CaminhadaQuaresma() {
  const hoje = useHoje();
  const diasBrutos = useArmazenado(CHAVE_DIAS);
  const s = hoje ? situacaoQuaresma(hoje) : null;

  // Índices (0 a 45) dos dias rezados na Quaresma deste ano.
  const rezados = useMemo(() => {
    const set = new Set<number>();
    if (!hoje) return set;
    const inicio = { ano: hoje.ano, ...INICIO };
    for (const iso of lerJson<string[]>(diasBrutos, [])) {
      if (typeof iso !== "string") continue;
      const [ano, mes, dia] = iso.split("-").map(Number);
      if (ano !== hoje.ano) continue;
      const i = diferencaDias(inicio, { ano, mes, dia });
      if (i >= 0 && i < TOTAL) set.add(i);
    }
    return set;
  }, [diasBrutos, hoje]);

  const hojeIdx = s?.fase === "durante" ? s.dia - 1 : -1;
  const n = rezados.size;

  return (
    <div>
      <div aria-hidden="true" className="flex h-4 items-stretch gap-[2px]">
        {Array.from({ length: TOTAL }, (_, i) => {
          const cor = rezados.has(i)
            ? "bg-dourado"
            : hojeIdx >= 0 && i < hojeIdx
              ? "bg-texto-suave/35"
              : "bg-borda";
          const contorno =
            i === hojeIdx
              ? " outline outline-2 outline-offset-2 outline-destaque"
              : "";
          return (
            <span
              key={i}
              className={`flex-1 rounded-[2px] transition-colors duration-300 ${cor}${contorno}`}
            />
          );
        })}
      </div>
      <div className="mt-2.5 flex justify-between text-xs text-texto-suave">
        <span>15 ago · Assunção</span>
        <span>29 set · São Miguel</span>
      </div>

      {/* Duas linhas reservadas: o texto muda depois de hidratar. */}
      <p
        aria-live="polite"
        className="mt-5 min-h-[3.25rem] text-[15px] leading-relaxed text-texto"
      >
        {!s ? (
          <span className="text-texto-suave">
            Os dias em que você rezar ficam marcados aqui.
          </span>
        ) : s.fase === "antes" ? (
          <>
            Começa em{" "}
            <strong className="font-semibold text-destaque">
              15 de agosto
            </strong>
            , daqui a {s.faltam} {s.faltam === 1 ? "dia" : "dias"}. Os dias em
            que você rezar ficam marcados aqui.
          </>
        ) : (
          <>
            <strong className="font-semibold text-destaque">
              {s.faltam === 0
                ? "Hoje é a festa de São Miguel!"
                : `Dia ${s.dia} de ${s.total}.`}
            </strong>{" "}
            {n === 0
              ? "Reze as orações de hoje e marque o seu primeiro dia."
              : `Você rezou em ${n} ${n === 1 ? "dia" : "dias"}${
                  rezados.has(hojeIdx) ? ", inclusive hoje" : ""
                }.`}
          </>
        )}
      </p>
      <p className="mt-1 text-xs text-texto-suave">
        Fica só neste aparelho; nada é enviado.
      </p>
    </div>
  );
}
