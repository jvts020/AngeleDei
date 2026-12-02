import Link from "@/components/ui/Link";
import type { CatequeseResumo } from "@/lib/dados/catequeses";
import { numeroLicao } from "./CardLicao";

function Lista({
  licoes,
  atual,
}: {
  licoes: CatequeseResumo[];
  atual: string;
}) {
  return (
    <ol className="flex flex-col gap-1 text-[15px]">
      {licoes.map((l, i) => {
        const ativa = l.slug === atual;
        return (
          <li key={l.id}>
            <Link
              href={`/catequese/${l.slug}`}
              aria-current={ativa ? "page" : undefined}
              // Ativo: fundo superficie, filete dourado de 2px à esquerda
              // (a borda transparente nos demais mantém o alinhamento).
              className={`flex min-h-11 items-center gap-3 rounded-r-[10px] border-l-2 px-3.5 py-2.5 transition-colors ${
                ativa
                  ? "border-dourado bg-superficie font-medium text-titulo"
                  : "border-transparent text-texto hover:bg-superficie-alt"
              }`}
            >
              <span
                // text-destaque (não dourado): número é texto e precisa de AA
                // sobre superficie nos dois temas.
                className="min-w-[26px] font-serif text-xl text-destaque"
              >
                {numeroLicao(i + 1)}
              </span>
              {l.titulo}
            </Link>
          </li>
        );
      })}
    </ol>
  );
}

/**
 * Navegação entre as lições: lista lateral fixa no desktop; no celular, um
 * acordeão nativo (<details>) que não precisa de JavaScript.
 */
export function NavLicoes({
  licoes,
  atual,
}: {
  licoes: CatequeseResumo[];
  atual: string;
}) {
  const posicao = licoes.findIndex((l) => l.slug === atual) + 1;
  return (
    <>
      <nav
        aria-label="Lições"
        className="hidden lg:sticky lg:top-24 lg:block lg:w-[260px] lg:shrink-0"
      >
        <p className="pb-2.5 text-xs font-semibold uppercase tracking-[2px] text-destaque">
          Lições
        </p>
        <Lista licoes={licoes} atual={atual} />
      </nav>

      <details className="group rounded-xl border border-borda bg-superficie lg:hidden">
        <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-3 px-4 text-sm font-semibold text-titulo [&::-webkit-details-marker]:hidden">
          <span>
            Lições{" "}
            <span className="font-normal text-texto-suave">
              · {posicao} de {licoes.length}
            </span>
          </span>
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
        <nav aria-label="Lições" className="border-t border-borda p-2">
          <Lista licoes={licoes} atual={atual} />
        </nav>
      </details>
    </>
  );
}
