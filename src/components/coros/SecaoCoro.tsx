import { Imagem } from "@/components/ui/Imagem";
import { Markdown } from "@/components/ui/Markdown";
import { ancoraCoro, separarReferencias } from "@/lib/coros-info";
import type { Coro } from "@/lib/dados/coros";
import { atraso, REVELAR } from "@/lib/revelar";

const ROTULO = "text-xs font-semibold uppercase tracking-[2px] text-destaque";

/**
 * Seção de um coro em /coros: imagem em arco (ou número grande) e o conteúdo
 * estruturado — significado, missão, referências, frase e "Para saber mais".
 * `inverter` alterna a imagem para a direita no desktop.
 *
 * Animações (globals.css, bloco "/coros"): a figura cresce ao aparecer, tem
 * brilho, reflexo e zoom no hover, paralaxe no número (sem imagem) e um anel dourado
 * quando se chega pelo mapa (data-chegada, ver ChegadaCoro).
 */
export function SecaoCoro({
  coro: c,
  numero,
  hierarquia,
  inverter,
}: {
  coro: Coro;
  numero: number;
  hierarquia: string;
  inverter: boolean;
}) {
  const slug = ancoraCoro(c.nome);
  const referencias = separarReferencias(c.referencias);

  // Itens do conteúdo entram em sequência ao rolar.
  let passo = 0;
  const revelar = () => ({ ...REVELAR, style: atraso(++passo) });

  return (
    <section
      id={slug}
      aria-labelledby={`${slug}-titulo`}
      className="coro-secao grid scroll-mt-6 items-center gap-8 md:grid-cols-2 md:gap-14"
    >
      <div
        data-revelar="arco"
        className={`coro-figura relative mx-auto w-full max-w-[420px] ${inverter ? "md:order-2" : ""}`}
      >
        <span aria-hidden="true" className="coro-brilho" />
        {c.imagem ? (
          <Imagem
            imagem={c.imagem}
            arco
            posicao="topo"
            sizes="(min-width: 1240px) 420px, (min-width: 768px) 42vw, 100vw"
            className="coro-arco carregando-brilho aspect-[4/5] border border-borda"
          />
        ) : (
          // Sem imagem: arco com o número do coro em destaque.
          <div
            aria-hidden="true"
            className="coro-arco flex aspect-[4/5] items-center justify-center overflow-hidden rounded-[180px_180px_12px_12px] border border-borda bg-superficie-alt md:rounded-[220px_220px_12px_12px]"
          >
            <span className="coro-numero font-serif text-[120px] font-semibold leading-none text-destaque md:text-[160px]">
              {numero}
            </span>
          </div>
        )}
        <span aria-hidden="true" className="coro-reflexo">
          <span className="hero-reflexo" />
        </span>
      </div>

      <div>
        <div {...REVELAR}>
          <p className={ROTULO}>
            {hierarquia} · {numero}
          </p>
          <h3
            id={`${slug}-titulo`}
            className="coro-titulo mt-2 w-fit font-serif text-[40px] font-semibold leading-tight text-titulo md:text-[48px]"
          >
            {c.nome}
          </h3>
        </div>

        <dl className="mt-6 flex flex-col gap-6">
          {c.significado && (
            <div {...revelar()}>
              <dt className={ROTULO}>Significado</dt>
              <dd className="mt-1.5 text-[17px] leading-relaxed text-texto">
                {c.significado}
              </dd>
            </div>
          )}
          {c.missao && (
            <div {...revelar()}>
              <dt className={ROTULO}>Missão</dt>
              <dd className="mt-1.5 whitespace-pre-line font-leitura text-[17px] leading-[1.7] text-texto md:text-[18px]">
                {c.missao}
              </dd>
            </div>
          )}
          {referencias.length > 0 && (
            <div {...revelar()}>
              <dt className={ROTULO}>Na Escritura</dt>
              <dd className="mt-2">
                <ul className="flex flex-wrap gap-2">
                  {referencias.map((r) => (
                    <li
                      key={r}
                      className="rounded-full border border-borda bg-superficie px-3 py-1 text-sm tabular-nums text-texto"
                    >
                      {r}
                    </li>
                  ))}
                </ul>
              </dd>
            </div>
          )}
          {c.frase && (
            <div {...revelar()}>
              <dt className={ROTULO}>Em uma frase</dt>
              <dd className="mt-2 border-l-2 border-dourado pl-4 font-serif text-[22px] italic leading-snug text-titulo md:text-[24px]">
                {c.frase}
              </dd>
            </div>
          )}
        </dl>

        {c.descricao_md?.trim() && (
          <details
            {...revelar()}
            className="group mt-6 rounded-xl border border-borda bg-superficie"
          >
            <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-semibold text-titulo [&::-webkit-details-marker]:hidden">
              Para saber mais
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
                className="transition-transform group-open:rotate-180 motion-reduce:transition-none"
              >
                <path d="M6 9l6 6 6-6" />
              </svg>
            </summary>
            <div className="border-t border-borda px-4 py-4">
              <Markdown compacto>{c.descricao_md}</Markdown>
            </div>
          </details>
        )}
      </div>
    </section>
  );
}
