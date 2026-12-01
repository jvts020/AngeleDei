import type { Metadata } from "next";
import { numeroLicao } from "@/components/catequese/CardLicao";
import { Eyebrow, LinkSeta } from "@/components/home/Secao";
import { Container } from "@/components/ui/Container";
import { Imagem } from "@/components/ui/Imagem";
import { Markdown } from "@/components/ui/Markdown";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { SLUG_NOVE_COROS } from "@/lib/catequese-regras";
import { ancoraCoro, infoHierarquia } from "@/lib/coros-info";
import { catequesesLista } from "@/lib/dados/catequeses";
import { corosPorHierarquia } from "@/lib/dados/coros";
import { atraso, REVELAR } from "@/lib/revelar";

const DESCRICAO =
  "Serafins, Querubins, Tronos, Dominações, Virtudes, Potestades, Principados, Arcanjos e Anjos: os nove coros angélicos em três hierarquias, segundo a Tradição da Igreja.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Os nove coros dos anjos",
    description: DESCRICAO,
    alternates: { canonical: "/coros" },
    openGraph: {
      title: "Os nove coros dos anjos",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/coros",
    },
  };
}

export default async function CorosPage() {
  const [hierarquias, licoes] = await Promise.all([
    corosPorHierarquia(),
    catequesesLista(),
  ]);
  const posicaoLicao = licoes.findIndex((l) => l.slug === SLUG_NOVE_COROS) + 1;
  // Numeração contínua 1–9 entre as hierarquias.
  const inicio = hierarquias.map((_, i) =>
    hierarquias.slice(0, i).reduce((n, h) => n + h.coros.length, 0),
  );

  return (
    <div className="pb-16 pt-12 md:pb-24 md:pt-20">
      <RevelarAoRolar />
      <Container>
        <header className="max-w-[760px]">
          <div className="anim-entrada">
            <Eyebrow>Os nove coros</Eyebrow>
          </div>
          <h1 className="anim-entrada [--i:1] mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
            A hierarquia celeste
          </h1>
          <p className="anim-entrada [--i:2] mt-4 text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
            A divisão dos anjos em nove coros, agrupados em três hierarquias,
            foi exposta por volta do ano 500 pelo autor conhecido como
            Pseudo-Dionísio Areopagita, na obra <em>A Hierarquia Celeste</em>, e
            retomada por São Tomás de Aquino na <em>Suma Teológica</em> (I, q.
            108). Não é um dogma definido, mas uma tradição venerável, acolhida
            por muitos santos e doutores da Igreja.
          </p>
        </header>

        {hierarquias.length === 0 ? (
          <p className="mt-12 text-texto-suave">
            Os coros ainda não foram cadastrados.
          </p>
        ) : (
          <div className="mt-12 flex flex-col gap-14 md:mt-16 md:gap-20">
            {hierarquias.map((h, hi) => {
              const info = infoHierarquia(h.numero);
              return (
                <section
                  key={h.numero}
                  aria-labelledby={`hierarquia-${h.numero}`}
                >
                  <div
                    {...REVELAR}
                    className="flex flex-wrap items-baseline gap-x-4 gap-y-1"
                  >
                    <h2
                      id={`hierarquia-${h.numero}`}
                      className="font-serif text-[30px] font-semibold text-titulo md:text-[40px]"
                    >
                      {info.titulo}
                    </h2>
                    {info.sub && (
                      <p className="text-[15px] text-texto-suave">{info.sub}</p>
                    )}
                  </div>

                  <ul className="mt-6 grid gap-5 md:grid-cols-3 md:gap-6">
                    {h.coros.map((c, i) => {
                      const numero = inicio[hi] + i + 1;
                      return (
                        <li
                          key={c.id}
                          id={ancoraCoro(c.nome)}
                          {...REVELAR}
                          style={atraso(i + 1)}
                          className="flex flex-col gap-4 rounded-[14px] border border-borda bg-superficie p-6"
                        >
                          {c.imagem && (
                            <Imagem
                              imagem={c.imagem}
                              posicao="topo"
                              sizes="(min-width: 1240px) 360px, (min-width: 768px) 30vw, 100vw"
                              className="carregando-brilho aspect-[4/5] overflow-hidden rounded-t-full rounded-b-xl"
                            />
                          )}
                          <div className="flex items-center gap-3">
                            <span
                              aria-hidden="true"
                              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-noite font-serif text-xl text-noite-destaque"
                            >
                              {numero}
                            </span>
                            <h3 className="font-serif text-[28px] font-semibold text-titulo">
                              <span className="sr-only">{numero}. </span>
                              {c.nome}
                            </h3>
                          </div>
                          {c.descricao_md?.trim() ? (
                            <Markdown compacto>
                              {c.descricao_md}
                            </Markdown>
                          ) : (
                            <p className="font-serif text-[17px] italic text-texto-suave">
                              Descrição em preparação.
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
        )}

        {posicaoLicao > 0 && (
          <div
            {...REVELAR}
            className="mt-14 border-t border-borda pt-8 md:mt-20"
          >
            <LinkSeta href={`/catequese/${SLUG_NOVE_COROS}`}>
              Estudar na catequese: lição {numeroLicao(posicaoLicao)} · Os nove
              coros
            </LinkSeta>
          </div>
        )}
      </Container>
    </div>
  );
}
