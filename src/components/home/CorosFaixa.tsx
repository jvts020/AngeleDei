import Link from "@/components/ui/Link";
import { ancoraCoro, infoHierarquia } from "@/lib/coros-info";
import { atraso, REVELAR } from "@/lib/revelar";
import { Imagem } from "@/components/ui/Imagem";
import { Container } from "@/components/ui/Container";
import type { Hierarquia } from "@/lib/dados/coros";
import { ESPACO_SECAO, LinkSeta } from "./Secao";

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
                {infoHierarquia(h.numero).titulo}
              </h3>
              <ul className="mt-4 flex flex-col items-center gap-1">
                {h.coros.map((c) => (
                  <li key={c.id}>
                    {/* Cada coro leva à sua âncora em /coros. */}
                    <Link
                      href={`/coros#${ancoraCoro(c.nome)}`}
                      className="group inline-flex min-h-11 items-center gap-3 rounded-full px-3 transition-colors hover:text-destaque"
                    >
                      {c.imagem && (
                        <Imagem
                          imagem={c.imagem}
                          sizes="40px"
                          className="carregando-brilho h-10 w-10 shrink-0 overflow-hidden rounded-full border border-borda"
                        />
                      )}
                      <span className="font-serif text-2xl text-titulo transition-colors group-hover:text-destaque md:text-[28px]">
                        {c.nome}
                      </span>
                    </Link>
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
