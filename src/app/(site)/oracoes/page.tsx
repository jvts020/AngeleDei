import type { Metadata } from "next";
import { CopiarOracao } from "@/components/home/CopiarOracao";
import { Eyebrow } from "@/components/home/Secao";
import { Container } from "@/components/ui/Container";
import { Ornamento } from "@/components/ui/Ornamento";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { oracoesPublicadas } from "@/lib/dados/oracoes";
import { textoParaCopiar } from "@/lib/oracao-texto";
import { atraso, REVELAR, REVELAR_LINHA } from "@/lib/revelar";

const DESCRICAO =
  "Orações tradicionais da Igreja aos Santos Anjos e ao anjo da guarda, para rezar todos os dias.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Orações aos Santos Anjos",
    description: DESCRICAO,
    alternates: { canonical: "/oracoes" },
    openGraph: {
      title: "Rezar com os anjos",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/oracoes",
    },
  };
}

export default async function OracoesPage() {
  const oracoes = await oracoesPublicadas();

  return (
    <div className="pb-16 pt-12 md:pb-24 md:pt-20">
      <RevelarAoRolar />
      <Container>
        <header className="mx-auto max-w-[680px] text-center">
          <div className="anim-entrada">
            <Eyebrow>Orações</Eyebrow>
          </div>
          <h1 className="anim-entrada [--i:1] mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
            Rezar com os anjos
          </h1>
          <p className="anim-entrada [--i:2] mt-4 text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
            {DESCRICAO}
          </p>
        </header>

        {oracoes.length === 0 ? (
          <p className="mt-12 text-center text-texto-suave">
            Nenhuma oração publicada ainda.
          </p>
        ) : (
          <>
            {/* Índice: âncoras /oracoes#slug (o scroll-padding-top do <html>
                deixa o título visível abaixo do header fixo). */}
            <nav
              aria-label="Índice das orações"
              className="anim-entrada [--i:3] mx-auto mt-10 max-w-[680px]"
            >
              <ul className="flex flex-wrap justify-center gap-2">
                {oracoes.map((o) => (
                  <li key={o.id}>
                    <a
                      href={`#${o.slug}`}
                      className="inline-flex min-h-11 items-center rounded-full border border-borda px-4 text-sm font-medium text-texto transition-colors hover:border-destaque hover:text-destaque"
                    >
                      {o.titulo}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>

            <div className="mt-12 flex flex-col gap-6 md:mt-16 md:gap-8">
              {oracoes.map((o) => (
                <section
                  key={o.id}
                  id={o.slug}
                  aria-labelledby={`${o.slug}-titulo`}
                  className="mx-auto w-full max-w-[760px] rounded-2xl border border-borda bg-superficie-alt px-6 py-12 text-center md:px-14 md:py-16"
                >
                  <div {...REVELAR}>
                    <Ornamento fio={{ ...REVELAR_LINHA, style: atraso(1) }} />
                  </div>
                  <h2
                    {...REVELAR}
                    style={atraso(1)}
                    id={`${o.slug}-titulo`}
                    className="mt-6 font-serif text-[26px] font-semibold leading-tight text-titulo md:text-[32px]"
                  >
                    {o.titulo}
                  </h2>
                  <p
                    {...REVELAR}
                    style={atraso(2)}
                    className="mx-auto mt-6 max-w-[620px] whitespace-pre-line font-serif text-[19px] leading-relaxed text-texto md:text-[22px]"
                  >
                    {o.texto}
                  </p>
                  {o.origem && (
                    <p
                      {...REVELAR}
                      style={atraso(3)}
                      className="mt-4 font-serif text-[15px] italic text-texto-suave"
                    >
                      — {o.origem}
                    </p>
                  )}
                  <div
                    {...REVELAR}
                    style={atraso(4)}
                    className="mt-6 flex justify-center"
                  >
                    <CopiarOracao texto={textoParaCopiar(o)} />
                  </div>
                </section>
              ))}
            </div>
          </>
        )}
      </Container>
    </div>
  );
}
