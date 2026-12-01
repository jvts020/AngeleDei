import { REVELAR, atraso } from "@/lib/revelar";
import type { FestaProxima } from "@/lib/dados/festas";
import { dataCurta } from "@/lib/dados/tempo";

// Bloco sempre escuro (fundo noite nos dois temas), com tokens fixos noite-*.
export function FestasCalendario({ festas }: { festas: FestaProxima[] }) {
  return (
    <section
      {...REVELAR}
      aria-labelledby="festas-titulo"
      className="flex flex-col gap-3.5 rounded-[14px] bg-noite p-6 text-rodape-titulo dark:border dark:border-borda dark:border-t-2 dark:border-t-dourado md:flex-[1_1_520px] md:rounded-2xl md:p-11"
    >
      <p className="text-[11px] font-semibold uppercase tracking-[2px] text-noite-destaque md:text-[13px] md:tracking-[3px]">
        Calendário litúrgico
      </p>
      <h2
        id="festas-titulo"
        className="font-serif text-[26px] font-semibold leading-tight md:text-[38px]"
      >
        Festas dos anjos
      </h2>
      <ul className="mt-2 flex flex-col gap-3">
        {festas.map((f, i) => (
          <li
            key={f.id}
            {...REVELAR}
            style={atraso(i + 2)}
            className="flex items-baseline gap-5 border-t border-noite-borda pt-3"
          >
            <strong className="min-w-[70px] font-semibold text-noite-destaque">
              {dataCurta(f.dia, f.mes)}
            </strong>
            <span className="flex flex-1 flex-wrap items-baseline gap-x-3 gap-y-1">
              <span>{f.titulo}</span>
              {f.proxima && (
                <span className="rounded-full border border-noite-destaque px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[1px] text-noite-destaque">
                  Próxima
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
