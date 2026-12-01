import { atraso, REVELAR } from "@/lib/revelar";
import { Imagem } from "@/components/ui/Imagem";
import { Container } from "@/components/ui/Container";
import type { Hierarquia } from "@/lib/dados/coros";
import { ESPACO_SECAO, LinkSeta } from "./Secao";

const NOMES_HIERARQUIA: Record<number, string> = {
  1: "Primeira hierarquia",
  2: "Segunda hierarquia",
  3: "Terceira hierarquia",
};

// Seção nova (não está no mockup): os nove coros em três colunas.
export function CorosFaixa({ hierarquias }: { hierarquias: Hierarquia[] }) {
  return (
    <section
      aria-labelledby="coros-titulo"
      className={`border-y border-borda bg-superficie-alt ${ESPACO_SECAO}`}
    >
      <Container className="text-center">
        <h2
          {...REVELAR}
          id="coros-titulo"
          className="font-serif text-[30px] font-semibold leading-tight text-titulo md:text-5xl"
        >
          Os nove coros
        </h2>
        <p
          {...REVELAR}
          style={atraso(1)}
          className="mx-auto mt-3 max-w-[560px] text-base leading-relaxed text-texto-suave md:text-[17px]"
        >
          A Tradição contempla os anjos em três hierarquias, cada uma com três
          coros.
        </p>

        <div className="mt-10 grid gap-8 md:mt-14 md:grid-cols-3 md:gap-0 md:divide-x md:divide-borda">
          {hierarquias.map((h, i) => (
            <div
              key={h.numero}
              {...REVELAR}
              style={atraso(i + 2)}
              className="md:px-8"
            >
              <h3 className="text-xs font-semibold uppercase tracking-[2px] text-destaque">
                {NOMES_HIERARQUIA[h.numero] ?? `Hierarquia ${h.numero}`}
              </h3>
              <ul className="mt-4 flex flex-col items-center gap-3">
                {h.coros.map((c) => (
                  <li key={c.id} className="flex items-center gap-3">
                    {c.imagem && (
                      <Imagem
                        imagem={c.imagem}
                        sizes="40px"
                        className="carregando-brilho h-10 w-10 shrink-0 overflow-hidden rounded-full border border-borda"
                      />
                    )}
                    <span className="font-serif text-2xl text-titulo md:text-[28px]">
                      {c.nome}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div {...REVELAR} style={atraso(5)}>
          <LinkSeta href="/coros" className="mt-10 md:mt-14">
            Conhecer os coros
          </LinkSeta>
        </div>
      </Container>
    </section>
  );
}
