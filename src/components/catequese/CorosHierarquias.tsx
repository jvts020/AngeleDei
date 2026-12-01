import { Imagem } from "@/components/ui/Imagem";
import type { Hierarquia } from "@/lib/dados/coros";
import { atraso, REVELAR } from "@/lib/revelar";

// Textos das hierarquias conforme o mockup aprovado (Catequese.dc.html).
const HIERARQUIAS: Record<number, { titulo: string; sub: string }> = {
  1: { titulo: "Primeira hierarquia", sub: "Contemplam a Deus face a face" },
  2: { titulo: "Segunda hierarquia", sub: "Governam a ordem da criação" },
  3: { titulo: "Terceira hierarquia", sub: "Servem diretamente os homens" },
};

/** Bloco da lição "Os nove coros": três hierarquias com os coros do banco. */
export function CorosHierarquias({
  hierarquias,
}: {
  hierarquias: Hierarquia[];
}) {
  // Numeração contínua 1–9: deslocamento de cada hierarquia pelas anteriores.
  const inicio = hierarquias.map((_, i) =>
    hierarquias.slice(0, i).reduce((n, h) => n + h.coros.length, 0),
  );
  return (
    <div className="flex flex-col gap-10">
      {hierarquias.map((h, hi) => {
        const info = HIERARQUIAS[h.numero] ?? {
          titulo: `Hierarquia ${h.numero}`,
          sub: "",
        };
        return (
          <section
            key={h.numero}
            aria-labelledby={`hierarquia-${h.numero}`}
            className="flex flex-col gap-[18px]"
          >
            <div
              {...REVELAR}
              className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1"
            >
              <h2
                id={`hierarquia-${h.numero}`}
                className="font-serif text-[30px] font-semibold text-titulo md:text-4xl"
              >
                {info.titulo}
              </h2>
              {info.sub && (
                <span className="text-sm text-texto-suave">{info.sub}</span>
              )}
            </div>
            <ul className="grid gap-4 sm:grid-cols-[repeat(auto-fit,minmax(200px,1fr))]">
              {h.coros.map((c, i) => {
                const numero = inicio[hi] + i + 1;
                return (
                  <li
                    key={c.id}
                    {...REVELAR}
                    style={atraso(i + 1)}
                    className="flex flex-col gap-2.5 rounded-[14px] border border-borda bg-superficie p-6"
                  >
                    {c.imagem ? (
                      <Imagem
                        imagem={c.imagem}
                        posicao="topo"
                        sizes="56px"
                        className="carregando-brilho h-14 w-14 overflow-hidden rounded-full border border-borda"
                      />
                    ) : (
                      <span
                        aria-hidden="true"
                        className="flex h-11 w-11 items-center justify-center rounded-full bg-noite font-serif text-xl text-noite-destaque"
                      >
                        {numero}
                      </span>
                    )}
                    <h3 className="font-serif text-[26px] font-semibold text-titulo">
                      {c.nome}
                    </h3>
                    {c.descricao_md && (
                      <p className="whitespace-pre-line text-sm leading-normal text-texto-suave">
                        {c.descricao_md}
                      </p>
                    )}
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </div>
  );
}
