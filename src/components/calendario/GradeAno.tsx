"use client";

import Link from "@/components/ui/Link";
import { useState } from "react";
import type { ItemMes } from "@/lib/dados/festas";
import { MESES } from "@/lib/dados/tempo";
import { ROTULO_TIPO, TIPOS_FESTA, type TipoFesta } from "@/lib/festas-regras";
import { MarcadorTipo } from "./MarcadorTipo";

type Filtro = "todas" | TipoFesta;

const CHIP =
  "inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors duration-200 motion-reduce:transition-none";

/**
 * O ano em grade (12 meses) com filtros por tipo. Os dados vêm prontos do
 * servidor (anoDosAnjos); aqui só se filtra. No celular a grade começa pelo
 * mês atual; a partir de sm, de janeiro a dezembro.
 */
export function GradeAno({
  meses,
  mesAtual,
}: {
  meses: ItemMes[][];
  mesAtual: number;
}) {
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const opcoes: { valor: Filtro; rotulo: string }[] = [
    { valor: "todas", rotulo: "Todas" },
    ...TIPOS_FESTA.map((t) => ({ valor: t, rotulo: ROTULO_TIPO[t].varios })),
  ];

  return (
    <div>
      <div
        role="group"
        aria-label="Filtrar por tipo"
        className="flex flex-wrap gap-2"
      >
        {opcoes.map(({ valor, rotulo }) => {
          const ativo = filtro === valor;
          return (
            <button
              key={valor}
              type="button"
              aria-pressed={ativo}
              onClick={() => setFiltro(valor)}
              className={`${CHIP} ${
                ativo
                  ? "border-dourado bg-dourado text-sobre-dourado"
                  : "border-borda text-texto hover:border-destaque hover:text-destaque"
              }`}
            >
              {valor !== "todas" && (
                <MarcadorTipo
                  tipo={valor}
                  className={
                    ativo
                      ? "[&>span]:border-sobre-dourado [&>span]:bg-sobre-dourado"
                      : ""
                  }
                />
              )}
              {rotulo}
            </button>
          );
        })}
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 md:gap-5 lg:grid-cols-3">
        {meses.map((itens, i) => {
          const mes = i + 1;
          const atual = mes === mesAtual;
          const visiveis =
            filtro === "todas"
              ? itens
              : itens.filter((it) => it.tipo === filtro);
          const nome = MESES[i].charAt(0).toUpperCase() + MESES[i].slice(1);
          return (
            <section
              key={mes}
              aria-labelledby={`mes-${mes}`}
              // Celular: meses anteriores ao atual vão para o fim da grade.
              className={`rounded-xl border bg-superficie p-5 md:p-6 ${
                atual ? "border-dourado" : "border-borda"
              } ${mes < mesAtual ? "order-last sm:order-none" : ""}`}
            >
              <h3
                id={`mes-${mes}`}
                className="flex items-baseline justify-between gap-3 font-serif text-[22px] font-semibold text-titulo"
              >
                {nome}
                {atual && (
                  <span className="font-sans text-[11px] font-semibold uppercase tracking-[1.5px] text-destaque">
                    Este mês
                  </span>
                )}
              </h3>

              {visiveis.length === 0 ? (
                <p className="mt-3 text-texto-suave" aria-label="Nenhuma data">
                  —
                </p>
              ) : (
                <ul className="mt-3 flex flex-col">
                  {visiveis.map((it) => (
                    <li
                      key={`${it.id}-${mes}`}
                      className="flex items-baseline gap-3 border-t border-borda py-2.5 first:border-t-0 first:pt-1"
                    >
                      <span
                        className={`shrink-0 font-serif font-semibold lining-nums tabular-nums ${
                          it.periodo
                            ? "w-auto text-[15px]"
                            : "w-7 text-[20px] leading-none"
                        } ${it.passada ? "text-texto-suave" : "text-destaque"}`}
                      >
                        {it.data}
                      </span>
                      <MarcadorTipo
                        tipo={it.tipo}
                        className={`relative top-[-1px] ${it.passada ? "opacity-50" : ""}`}
                      />
                      <span className="min-w-0 flex-1 text-[15px] leading-snug">
                        {it.link ? (
                          <Link
                            href={it.link}
                            className={`underline decoration-transparent underline-offset-4 transition-colors hover:text-destaque hover:decoration-destaque/50 ${
                              it.passada ? "text-texto-suave" : "text-titulo"
                            }`}
                          >
                            {it.titulo}
                          </Link>
                        ) : (
                          <span
                            className={
                              it.passada ? "text-texto-suave" : "text-titulo"
                            }
                          >
                            {it.titulo}
                          </span>
                        )}
                        <span className="sr-only">
                          {" "}
                          ({ROTULO_TIPO[it.tipo].um}
                          {it.passada ? ", já passou este ano" : ""})
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
