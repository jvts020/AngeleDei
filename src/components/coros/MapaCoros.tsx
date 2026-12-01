import { ancoraCoro, infoHierarquia } from "@/lib/coros-info";
import type { Hierarquia } from "@/lib/dados/coros";
import { atraso, REVELAR } from "@/lib/revelar";

// Intensidade do dourado por hierarquia: a de cima mais luminosa,
// descendo em intensidade (classes estáticas para o Tailwind gerar).
const FAIXA: Record<number, string> = {
  1: "bg-dourado/15 border-dourado/45 dark:bg-dourado/[0.08] dark:border-dourado/40",
  2: "bg-dourado/[0.09] border-dourado/30 dark:bg-dourado/[0.045] dark:border-dourado/25",
  3: "bg-dourado/[0.04] border-dourado/20 dark:bg-dourado/[0.02] dark:border-dourado/15",
};

/**
 * "Escada celeste": três faixas empilhadas (1ª → 3ª hierarquia), cada uma
 * com três degraus que levam à seção do coro (#serafins…). No celular vira
 * uma lista vertical compacta.
 */
export function MapaCoros({
  hierarquias,
  numeroDe,
}: {
  hierarquias: Hierarquia[];
  numeroDe: (id: number) => number;
}) {
  return (
    <nav id="mapa" aria-labelledby="mapa-titulo" className="scroll-mt-6">
      <h2 id="mapa-titulo" className="sr-only">
        Mapa dos nove coros
      </h2>
      <ol className="flex flex-col gap-3 md:gap-4">
        {hierarquias.map((h, i) => {
          const info = infoHierarquia(h.numero);
          return (
            <li
              key={h.numero}
              {...REVELAR}
              style={atraso(i)}
              className={`rounded-2xl border p-4 md:p-6 ${FAIXA[h.numero] ?? FAIXA[3]}`}
            >
              <p className="flex flex-wrap items-baseline gap-x-3 gap-y-0.5">
                <span className="text-xs font-semibold uppercase tracking-[2px] text-destaque">
                  {info.titulo}
                </span>
                <span className="text-sm text-texto-suave">{info.curta}</span>
              </p>
              <ul className="mt-3 flex flex-col gap-1.5 md:mt-4 md:grid md:grid-cols-3 md:gap-3">
                {h.coros.map((c) => (
                  <li key={c.id}>
                    <a
                      href={`#${ancoraCoro(c.nome)}`}
                      className="group flex min-h-12 items-center gap-3 rounded-xl border border-borda bg-superficie px-4 py-2.5 transition duration-200 hover:border-destaque hover:shadow-[0_14px_28px_-20px] hover:shadow-noite-escuro/40 motion-safe:hover:-translate-y-1 active:scale-[0.98] motion-reduce:transition-none md:h-full md:flex-col md:items-start md:gap-1 md:px-5 md:py-4"
                    >
                      <span className="min-w-6 origin-left font-serif text-xl font-semibold text-destaque transition-transform duration-300 motion-safe:group-hover:scale-125 md:text-2xl">
                        {numeroDe(c.id)}
                      </span>
                      <span className="font-serif text-xl font-semibold text-titulo transition-colors group-hover:text-destaque md:text-[24px]">
                        {c.nome}
                      </span>
                      {c.frase && (
                        <span className="hidden text-sm leading-snug text-texto-suave md:block">
                          {c.frase}
                        </span>
                      )}
                    </a>
                  </li>
                ))}
              </ul>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
