"use client";

import { useMemo } from "react";
import { TextoOracao } from "@/components/oracoes/TextoOracao";
import {
  ORACOES_QUARESMA,
  temLatim,
  type BlocoOracao,
} from "@/lib/quaresma-oracoes";
import { situacaoQuaresma } from "@/lib/quaresma";
import {
  CHAVE_DIAS,
  gravar,
  lerJson,
  useArmazenado,
  useHoje,
  useHojeIso,
} from "./armazenamento";

type Lingua = "pt" | "la";
const CHAVE_LINGUA = "angeledei:quaresma:lingua";

/**
 * As orações de cada dia da Quaresma, em português ou latim (a escolha fica
 * no aparelho). No fim, "Rezei as orações de hoje" marca o dia na
 * caminhada (mesma lista de dias da Coroinha).
 */
export function OracoesQuaresma() {
  const linguaBruta = useArmazenado(CHAVE_LINGUA);
  const lingua: Lingua =
    lerJson<Lingua>(linguaBruta, "pt") === "la" ? "la" : "pt";
  const hoje = useHoje();
  const hojeIso = useHojeIso();
  const diasBrutos = useArmazenado(CHAVE_DIAS);
  const dias = useMemo(() => {
    const d = lerJson<string[]>(diasBrutos, []);
    return Array.isArray(d) ? d : [];
  }, [diasBrutos]);
  const rezouHoje = !!hojeIso && dias.includes(hojeIso);
  const durante = hoje ? situacaoQuaresma(hoje).fase === "durante" : false;

  function marcar() {
    if (!hojeIso) return;
    gravar(
      CHAVE_DIAS,
      rezouHoje ? dias.filter((d) => d !== hojeIso) : [...dias, hojeIso],
    );
  }

  return (
    <div>
      {/* Escolha da língua: grupo de dois botões (aria-pressed). */}
      <div className="flex flex-col items-center gap-2">
        <div
          role="group"
          aria-label="Língua das orações"
          className="inline-flex rounded-full border border-borda bg-superficie p-1"
        >
          {(
            [
              ["pt", "Português"],
              ["la", "Latim"],
            ] as const
          ).map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              aria-pressed={lingua === valor}
              onClick={() => gravar(CHAVE_LINGUA, valor)}
              className={`min-h-11 rounded-full px-6 text-[15px] font-semibold transition-colors ${
                lingua === valor
                  ? "bg-dourado text-sobre-dourado"
                  : "text-texto-suave hover:text-destaque"
              }`}
            >
              {rotulo}
            </button>
          ))}
        </div>
        <p className="text-sm text-texto-suave">
          {lingua === "la"
            ? "Orações sem versão latina aparecem em português."
            : "Algumas orações têm também a versão em latim."}
        </p>
      </div>

      <ol className="mt-10 flex flex-col gap-5">
        {ORACOES_QUARESMA.map((o, i) => (
          <li
            key={o.id}
            id={`oracao-${o.id}`}
            className="scroll-mt-24 rounded-xl border border-borda bg-superficie px-5 py-7 md:px-10 md:py-9"
          >
            <div className="flex items-baseline gap-4">
              <span className="font-serif text-3xl leading-none text-destaque tabular-nums">
                {i + 1}
              </span>
              <div>
                <h3 className="font-serif text-[26px] font-semibold leading-tight text-titulo md:text-[30px]">
                  {o.titulo}
                </h3>
                {(o.nota || (lingua === "la" && !temLatim(o))) && (
                  <p className="mt-1 text-sm text-texto-suave">
                    {[
                      o.nota,
                      lingua === "la" && !temLatim(o) && "Só em português",
                    ]
                      .filter(Boolean)
                      .join(" · ")}
                  </p>
                )}
              </div>
            </div>
            <div className="mt-5 flex flex-col gap-4">
              {o.blocos.map((b, j) => (
                <Bloco key={j} bloco={b} lingua={lingua} />
              ))}
            </div>
          </li>
        ))}
      </ol>

      {/* Marca o dia na caminhada (só durante a Quaresma). */}
      <div className="mt-10 flex min-h-[6.5rem] flex-col items-center gap-3 text-center">
        {hoje && !durante && (
          <p className="max-w-[460px] text-sm text-texto-suave">
            De 15 de agosto a 29 de setembro, aqui você marca cada dia em que
            rezou, para acompanhar a sua caminhada.
          </p>
        )}
        {durante && (
          <>
            <button
              type="button"
              aria-pressed={rezouHoje}
              onClick={marcar}
              className={`inline-flex min-h-12 items-center gap-2.5 rounded-full px-7 text-[15px] font-semibold transition duration-200 active:scale-[0.98] ${
                rezouHoje
                  ? "border border-destaque text-destaque"
                  : "bg-dourado text-sobre-dourado hover:brightness-105"
              }`}
            >
              <svg
                aria-hidden="true"
                width="18"
                height="18"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {rezouHoje ? (
                  <path d="M5 12.5l4.5 4.5L19 7.5" />
                ) : (
                  <>
                    <circle cx="12" cy="12" r="8.5" />
                    <path d="M8.5 12.5l2.5 2.5 4.5-5" />
                  </>
                )}
              </svg>
              {rezouHoje ? "Dia marcado. Amém!" : "Rezei as orações de hoje"}
            </button>
            <p className="text-sm text-texto-suave" aria-live="polite">
              {rezouHoje
                ? "Hoje ficou marcado na sua caminhada. Toque de novo para desmarcar."
                : "Marque o dia para acompanhar a sua caminhada na Quaresma."}
            </p>
          </>
        )}
      </div>
    </div>
  );
}

function Bloco({ bloco, lingua }: { bloco: BlocoOracao; lingua: Lingua }) {
  if ("rubrica" in bloco) {
    return (
      <p className="text-[15px] italic leading-relaxed text-texto-suave">
        {bloco.rubrica}
      </p>
    );
  }
  const texto = lingua === "la" && bloco.la ? bloco.la : bloco.pt;
  return (
    <p
      lang={lingua === "la" && bloco.la ? "la" : undefined}
      className="whitespace-pre-line font-serif text-[19px] leading-relaxed text-texto md:text-[21px]"
    >
      <TextoOracao texto={texto} />
    </p>
  );
}
