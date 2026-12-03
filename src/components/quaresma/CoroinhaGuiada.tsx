"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TextoOracao } from "@/components/oracoes/TextoOracao";
import {
  CORO_DOS_PASSOS,
  ORACAO_BASE,
  PASSOS,
  situacaoQuaresma,
} from "@/lib/quaresma";
import {
  gravar,
  lerJson,
  useArmazenado,
  useHoje,
  useHojeIso,
} from "./armazenamento";

/**
 * Coroinha de São Miguel, um passo por vez. A pessoa avança com "Rezei…"
 * a cada conta (Pai-Nosso, Ave-Maria, Glória); os nove coros acendem à
 * medida que as saudações são rezadas.
 *
 * Tudo fica no aparelho (localStorage): onde parou e os dias em que a
 * Coroinha foi concluída. Nada vai para o servidor.
 */

const CHAVE_PROGRESSO = "angeledei:coroinha";
const CHAVE_DIAS = "angeledei:coroinha:dias";

type Modo = "inicio" | "rezando" | "concluida";
type Progresso = { passo: number; conta: number };

const BOTAO_PRIMARIO =
  "inline-flex min-h-12 items-center justify-center rounded-full bg-dourado px-7 text-[15px] font-semibold text-sobre-dourado transition duration-200 hover:brightness-105 active:scale-[0.98] motion-reduce:transition-none";
const BOTAO_SECUNDARIO =
  "inline-flex min-h-11 items-center justify-center rounded-full border border-titulo/30 px-5 text-[15px] font-medium text-titulo transition-colors hover:border-destaque hover:text-destaque";

/** Mantém a tela acesa enquanto reza (se o navegador permitir). */
function useTelaAcesa(ativo: boolean) {
  useEffect(() => {
    if (!ativo || !("wakeLock" in navigator)) return;
    let trava: WakeLockSentinel | null = null;
    let cancelado = false;
    const pedir = async () => {
      try {
        trava = await navigator.wakeLock.request("screen");
        if (cancelado) await trava.release();
      } catch {
        // Bateria fraca, aba oculta etc.: segue sem.
      }
    };
    const aoVoltar = () => {
      if (document.visibilityState === "visible") void pedir();
    };
    void pedir();
    document.addEventListener("visibilitychange", aoVoltar);
    return () => {
      cancelado = true;
      document.removeEventListener("visibilitychange", aoVoltar);
      void trava?.release().catch(() => {});
    };
  }, [ativo]);
}

export function CoroinhaGuiada() {
  const [modo, setModo] = useState<Modo>("inicio");
  const [{ passo, conta }, setProgresso] = useState<Progresso>({
    passo: 0,
    conta: 0,
  });
  // Lido do aparelho; null/vazio no HTML estático (o servidor não sabe).
  const progressoBruto = useArmazenado(CHAVE_PROGRESSO);
  const diasBrutos = useArmazenado(CHAVE_DIAS);
  const hoje = useHoje();
  const hojeIso = useHojeIso();
  const salvo = useMemo(() => {
    const p = lerJson<Progresso | null>(progressoBruto, null);
    return p && p.passo > 0 && p.passo < PASSOS.length ? p : null;
  }, [progressoBruto]);
  const dias = useMemo(() => {
    const d = lerJson<string[]>(diasBrutos, []);
    return Array.isArray(d) ? d : [];
  }, [diasBrutos]);
  const [anuncio, setAnuncio] = useState("");
  const cartao = useRef<HTMLDivElement>(null);
  const botao = useRef<HTMLButtonElement>(null);

  useTelaAcesa(modo === "rezando");

  // Enquanto reza, o botão "voltar ao topo" sai de cena (cobriria os botões).
  useEffect(() => {
    if (modo !== "rezando") return;
    const raiz = document.documentElement;
    raiz.setAttribute("data-rezando", "");
    return () => raiz.removeAttribute("data-rezando");
  }, [modo]);

  const atual = PASSOS[passo];
  const contaAtual = atual.contas[conta];
  const ultimoPasso = passo === PASSOS.length - 1;

  const irPara = useCallback((novo: Progresso, mudouPasso: boolean) => {
    setProgresso(novo);
    gravar(CHAVE_PROGRESSO, novo);
    const p = PASSOS[novo.passo];
    const c = p.contas[novo.conta];
    if (mudouPasso) {
      setAnuncio(
        `Passo ${novo.passo + 1} de ${PASSOS.length}: ${p.eyebrow}, ${p.titulo}.`,
      );
      // No celular o cartão pode estar fora da tela depois de um texto longo.
      const r = cartao.current?.getBoundingClientRect();
      if (r && r.top < 0) cartao.current?.scrollIntoView({ block: "start" });
    } else if (c) {
      const iguais = p.contas.filter((x) => x === c).length;
      const ordem = p.contas
        .slice(0, novo.conta + 1)
        .filter((x) => x === c).length;
      setAnuncio(
        `${ORACAO_BASE[c].nome}${iguais > 1 ? `, ${ordem} de ${iguais}` : ""}.`,
      );
    }
  }, []);

  const concluir = useCallback(() => {
    if (hojeIso && !dias.includes(hojeIso))
      gravar(CHAVE_DIAS, [...dias, hojeIso]);
    gravar(CHAVE_PROGRESSO, null);
    setModo("concluida");
    setAnuncio("Coroinha concluída. Amém.");
  }, [dias, hojeIso]);

  const avancar = useCallback(() => {
    if (conta < atual.contas.length - 1) {
      irPara({ passo, conta: conta + 1 }, false);
    } else if (!ultimoPasso) {
      irPara({ passo: passo + 1, conta: 0 }, true);
    } else {
      concluir();
    }
  }, [atual, conta, passo, ultimoPasso, irPara, concluir]);

  const voltar = useCallback(() => {
    if (conta > 0) irPara({ passo, conta: conta - 1 }, false);
    else if (passo > 0) irPara({ passo: passo - 1, conta: 0 }, true);
  }, [conta, passo, irPara]);

  // Setas do teclado: → avança, ← volta.
  useEffect(() => {
    if (modo !== "rezando") return;
    function aoTeclar(e: KeyboardEvent) {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const alvo = e.target as HTMLElement;
      if (alvo.closest("input, textarea, select")) return;
      if (e.key === "ArrowRight") {
        e.preventDefault();
        avancar();
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        voltar();
      }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [modo, avancar, voltar]);

  function comecar(de: Progresso = { passo: 0, conta: 0 }) {
    setModo("rezando");
    irPara(de, true);
    requestAnimationFrame(() => {
      cartao.current?.scrollIntoView({ block: "start" });
      botao.current?.focus({ preventScroll: true });
    });
  }

  // Dias desta Quaresma em que a Coroinha foi concluída.
  const situacao = hoje ? situacaoQuaresma(hoje) : null;
  const diasNaQuaresma =
    hoje && situacao?.fase === "durante"
      ? dias.filter((d) => {
          const [a, m, dd] = d.split("-").map(Number);
          return a === hoje.ano && (m === 8 ? dd >= 15 : m === 9 && dd <= 29);
        }).length
      : 0;

  const rotuloBotao = contaAtual
    ? `Rezei ${contaAtual === "gloria" ? "o Glória" : contaAtual === "ave-maria" ? "a Ave-Maria" : "o Pai-Nosso"}`
    : ultimoPasso
      ? "Amém"
      : "Continuar";
  const totalAves = atual.contas.filter((c) => c === "ave-maria").length;
  const aveAtual =
    contaAtual === "ave-maria"
      ? atual.contas.slice(0, conta + 1).filter((c) => c === "ave-maria").length
      : 0;
  // Fração do passo atual concluída, para a barra geral.
  const fracao = atual.contas.length ? conta / atual.contas.length : 0;
  const percentual = ((passo + fracao) / PASSOS.length) * 100;

  return (
    <div
      ref={cartao}
      className="scroll-mt-24 rounded-2xl border border-borda bg-superficie-alt px-5 py-8 md:px-12 md:py-12"
    >
      <p role="status" aria-live="polite" className="sr-only">
        {anuncio}
      </p>

      {modo === "inicio" && (
        <div className="flex flex-col items-center text-center">
          <p className="text-xs font-semibold uppercase tracking-[3px] text-destaque">
            Oração guiada · cerca de 15 minutos
          </p>
          <h2 className="mt-3 font-serif text-[32px] font-semibold leading-tight text-titulo md:text-[44px]">
            Coroinha de São Miguel
          </h2>
          <p className="mt-4 max-w-[560px] text-[16px] leading-relaxed text-texto-suave md:text-[17px]">
            Nove saudações, uma para cada coro dos anjos, cada uma com um
            Pai-Nosso e três Ave-Marias; depois, quatro Pai-Nossos e a oração
            final. Avance no seu ritmo: a cada oração, toque em “Rezei”.
          </p>
          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => comecar()}
              className={BOTAO_PRIMARIO}
            >
              {salvo ? "Começar do início" : "Começar a rezar"}
            </button>
            {salvo && (
              <button
                type="button"
                onClick={() => comecar(salvo)}
                className={BOTAO_SECUNDARIO}
              >
                Continuar de onde parei ({PASSOS[salvo.passo].titulo})
              </button>
            )}
          </div>
          {diasNaQuaresma > 0 && (
            <p className="mt-6 text-sm text-texto-suave">
              Você rezou a Coroinha em{" "}
              <strong className="font-semibold text-titulo">
                {diasNaQuaresma} {diasNaQuaresma === 1 ? "dia" : "dias"}
              </strong>{" "}
              desta Quaresma.
            </p>
          )}
        </div>
      )}

      {modo === "rezando" && (
        <div className="flex flex-col">
          {/* Nove coros: acendem quando a saudação é rezada. */}
          <ol
            aria-label="Os nove coros"
            className="relative mx-auto flex w-full max-w-[520px] items-center justify-between"
          >
            <span
              aria-hidden="true"
              className="absolute inset-x-2 top-1/2 h-px -translate-y-1/2 bg-borda"
            />
            {CORO_DOS_PASSOS.map(({ coro, indice }) => {
              const feito = passo > indice;
              const agora = passo === indice;
              return (
                <li key={coro} className="relative">
                  <span
                    aria-hidden="true"
                    className={`block rounded-full border transition duration-500 motion-reduce:transition-none ${
                      agora
                        ? "h-4 w-4 border-destaque bg-dourado shadow-[0_0_0_5px] shadow-dourado/25"
                        : feito
                          ? "h-3 w-3 border-dourado bg-dourado"
                          : "h-3 w-3 border-borda bg-superficie"
                    }`}
                  />
                  <span className="sr-only">
                    {coro}: {feito ? "rezado" : agora ? "agora" : "a rezar"}
                  </span>
                </li>
              );
            })}
          </ol>

          <div
            role="progressbar"
            aria-label="Progresso na Coroinha"
            aria-valuemin={1}
            aria-valuemax={PASSOS.length}
            aria-valuenow={passo + 1}
            aria-valuetext={`Passo ${passo + 1} de ${PASSOS.length}`}
            className="mx-auto mt-6 h-1 w-full max-w-[520px] overflow-hidden rounded-full bg-borda"
          >
            <div
              className="h-full rounded-full bg-dourado transition-[width] duration-500 motion-reduce:transition-none"
              style={{ width: `${percentual}%` }}
            />
          </div>

          {/* key: o conteúdo do passo entra com um fade a cada troca. */}
          <div
            key={passo}
            className="anim-passo mx-auto mt-8 flex w-full max-w-[640px] flex-col items-center text-center"
          >
            <p className="text-xs font-semibold uppercase tracking-[3px] text-destaque">
              {atual.eyebrow} · {passo + 1}/{PASSOS.length}
            </p>
            <h3 className="mt-2 font-serif text-[30px] font-semibold leading-tight text-titulo md:text-[40px]">
              {atual.titulo}
            </h3>
            <p className="mt-5 whitespace-pre-line font-serif text-[20px] leading-relaxed text-texto md:text-[24px]">
              <TextoOracao texto={atual.texto} />
            </p>

            {atual.contas.length > 0 && (
              <div className="mt-8 flex w-full flex-col items-center">
                {/* Contas: a grande é o Pai-Nosso (ou o Glória). */}
                <div aria-hidden="true" className="flex items-center gap-3">
                  {atual.contas.map((c, i) => (
                    <span
                      key={i}
                      className={`rounded-full border-2 transition duration-300 motion-reduce:transition-none ${
                        c === "ave-maria" ? "h-4 w-4" : "h-6 w-6"
                      } ${
                        i < conta
                          ? "border-dourado bg-dourado"
                          : i === conta
                            ? "border-destaque bg-transparent shadow-[0_0_0_4px] shadow-dourado/20"
                            : "border-borda bg-transparent"
                      }`}
                    />
                  ))}
                </div>
                {contaAtual && (
                  <div
                    key={conta}
                    className="anim-passo mt-5 w-full max-w-[560px] rounded-xl border border-borda bg-superficie px-5 py-4"
                  >
                    <p className="text-xs font-semibold uppercase tracking-[2px] text-destaque">
                      {ORACAO_BASE[contaAtual].nome}
                      {totalAves > 1 &&
                        aveAtual > 0 &&
                        ` · ${aveAtual} de ${totalAves}`}
                    </p>
                    <p className="mt-2 text-[14px] leading-relaxed text-texto-suave md:text-[15px]">
                      {ORACAO_BASE[contaAtual].texto}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* No celular, os botões ficam presos no pé da tela (acima da
              barra de atalhos) para avançar sem rolar a cada conta. */}
          <div className="sticky bottom-[calc(2.8125rem+env(safe-area-inset-bottom))] z-10 -mx-5 mt-6 flex items-center justify-center gap-3 border-t border-borda bg-superficie-alt/95 px-5 py-3 backdrop-blur md:static md:mx-0 md:mt-8 md:border-0 md:bg-transparent md:p-0 md:backdrop-blur-none">
            <button
              type="button"
              onClick={voltar}
              disabled={passo === 0 && conta === 0}
              className={`${BOTAO_SECUNDARIO} disabled:pointer-events-none disabled:opacity-40`}
            >
              Voltar
            </button>
            <button
              ref={botao}
              type="button"
              onClick={avancar}
              className={`${BOTAO_PRIMARIO} flex-1 sm:flex-none sm:min-w-[220px]`}
            >
              {rotuloBotao}
            </button>
          </div>
          <div className="mt-4 flex justify-center">
            <button
              type="button"
              onClick={() => {
                setModo("inicio");
              }}
              className="inline-flex min-h-11 items-center text-sm text-texto-suave underline decoration-texto-suave/40 underline-offset-4 hover:text-destaque"
            >
              Pausar e continuar depois
            </button>
          </div>
          <p className="mt-2 hidden text-center text-xs text-texto-suave md:block">
            Dica: use as setas → e ← do teclado.
          </p>
        </div>
      )}

      {modo === "concluida" && (
        <div className="anim-passo flex flex-col items-center text-center">
          <ol aria-hidden="true" className="flex items-center gap-2.5">
            {CORO_DOS_PASSOS.map(({ coro }) => (
              <li
                key={coro}
                className="h-3 w-3 rounded-full bg-dourado shadow-[0_0_10px_1px] shadow-dourado/50"
              />
            ))}
          </ol>
          <p className="mt-8 text-xs font-semibold uppercase tracking-[3px] text-destaque">
            Coroinha concluída
          </p>
          <h3 className="mt-3 font-serif text-[40px] font-semibold leading-tight text-titulo md:text-[52px]">
            Amém.
          </h3>
          <p className="mt-4 max-w-[520px] font-serif text-[20px] italic leading-relaxed text-texto">
            São Miguel Arcanjo, defendei-nos no combate.
          </p>
          {situacao?.fase === "durante" && diasNaQuaresma > 0 && (
            <p className="mt-6 text-[15px] text-texto-suave">
              Dia {situacao.dia} da Quaresma de São Miguel · você rezou em{" "}
              <strong className="font-semibold text-titulo">
                {diasNaQuaresma} {diasNaQuaresma === 1 ? "dia" : "dias"}
              </strong>
              . Até amanhã!
            </p>
          )}
          <div className="mt-8">
            <button
              type="button"
              onClick={() => setModo("inicio")}
              className={BOTAO_SECUNDARIO}
            >
              Voltar ao início
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
