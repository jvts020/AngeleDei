import Link from "@/components/ui/Link";
import type { FestaCalculada } from "@/lib/dados/festas";
import { dataCurta } from "@/lib/dados/tempo";
import { REVELAR, atraso } from "@/lib/revelar";

function situacao(f: FestaCalculada): string {
  if (f.ativo && f.diaDoPeriodo && f.totalDias)
    return `Em curso · dia ${f.diaDoPeriodo} de ${f.totalDias}`;
  if (f.diasFaltando === 0) return "Hoje";
  if (f.diasFaltando === 1) return "Amanhã";
  return `Faltam ${f.diasFaltando.toLocaleString("pt-BR")} dias`;
}

/**
 * Próximas datas do calendário na home (período em curso primeiro).
 * Bloco sempre escuro (fundo noite nos dois temas), com tokens fixos noite-*.
 */
export function FestasCalendario({ festas }: { festas: FestaCalculada[] }) {
  return (
    <section
      {...REVELAR}
      aria-labelledby="festas-titulo"
      className="flex flex-col gap-3.5 rounded-[14px] bg-noite p-6 text-rodape-titulo dark:border dark:border-borda dark:border-t-2 dark:border-t-dourado md:flex-[1_1_520px] md:rounded-2xl md:p-11"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[2px] text-noite-destaque md:text-[13px] md:tracking-[3px]">
        Calendário
      </p>
      <h2
        id="festas-titulo"
        className="font-serif text-[26px] font-semibold leading-tight md:text-[38px]"
      >
        O ano com os anjos
      </h2>
      <ul className="mt-2 flex flex-col">
        {festas.map((f, i) => {
          const data = f.periodo
            ? `${dataCurta(f.dia, f.mes)} – ${dataCurta(f.dia_fim!, f.mes_fim!)}`
            : dataCurta(f.dia, f.mes);
          const conteudo = (
            <>
              <span className="min-w-[70px] font-semibold text-noite-destaque lining-nums tabular-nums">
                {data}
              </span>
              <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="transition-colors group-hover:text-noite-destaque">
                  {f.titulo}
                </span>
                <span className="text-[13px] text-rodape-texto">
                  {situacao(f)}
                </span>
              </span>
            </>
          );
          return (
            <li
              key={f.id}
              {...REVELAR}
              style={atraso(i + 2)}
              className="border-t border-noite-borda"
            >
              {f.link ? (
                <Link
                  href={f.link}
                  className="group flex min-h-11 flex-wrap items-baseline gap-x-5 gap-y-1 py-3"
                >
                  {conteudo}
                </Link>
              ) : (
                <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1 py-3">
                  {conteudo}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      <Link
        href="/calendario"
        className="group mt-1 inline-flex min-h-11 items-center gap-1.5 self-start text-[15px] font-semibold text-rodape-titulo transition-colors hover:text-noite-destaque"
      >
        Ver o calendário completo
        <span
          aria-hidden="true"
          className="transition-transform duration-200 motion-safe:group-hover:translate-x-1"
        >
          →
        </span>
      </Link>
    </section>
  );
}
