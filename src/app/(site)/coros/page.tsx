import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import { ChegadaCoro } from "@/components/coros/ChegadaCoro";
import { MapaCoros } from "@/components/coros/MapaCoros";
import { SecaoCoro } from "@/components/coros/SecaoCoro";
import { VoltarAoMapa } from "@/components/coros/VoltarAoMapa";
import { Eyebrow, LinkSeta } from "@/components/home/Secao";
import { Container } from "@/components/ui/Container";
import { Imagem } from "@/components/ui/Imagem";
import { Ornamento } from "@/components/ui/Ornamento";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { SLUG_NOVE_COROS } from "@/lib/catequese-regras";
import { infoHierarquia } from "@/lib/coros-info";
import { corosPorHierarquia } from "@/lib/dados/coros";
import { imagemPorChave, urlImagem } from "@/lib/dados/imagens";
import { REVELAR, REVELAR_LINHA } from "@/lib/revelar";

const DESCRICAO =
  "Serafins, Querubins, Tronos, Dominações, Virtudes, Potestades, Principados, Arcanjos e Anjos: guia ilustrado dos nove coros angélicos, com o significado, a missão e as passagens da Escritura de cada um.";

export async function generateMetadata(): Promise<Metadata> {
  const hero = await imagemPorChave("coros-hero");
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
      images: hero
        ? [
            {
              url: urlImagem(hero.storage_path),
              alt: hero.alt,
              ...(hero.largura && hero.altura
                ? { width: hero.largura, height: hero.altura }
                : {}),
            },
          ]
        : OG_PADRAO,
    },
  };
}

export default async function CorosPage() {
  const [hierarquias, hero] = await Promise.all([
    corosPorHierarquia(),
    imagemPorChave("coros-hero"),
  ]);

  // Numeração contínua 1–9 (pela ordem do id, já ordenado na consulta).
  const ordem = hierarquias.flatMap((h) => h.coros.map((c) => c.id));
  const numeroDe = (id: number) => ordem.indexOf(id) + 1;

  return (
    <div className="pb-16 pt-12 md:pb-24 md:pt-20">
      <RevelarAoRolar />
      <VoltarAoMapa />
      <ChegadaCoro />
      <Container>
        {/* a) Abertura: texto + imagem "coros-hero" em arco, se houver. */}
        <header
          className={
            hero
              ? "grid items-center gap-10 md:grid-cols-[minmax(0,1fr)_340px] md:gap-14 lg:grid-cols-[minmax(0,1fr)_400px]"
              : "max-w-[760px]"
          }
        >
          <div>
            <div className="anim-entrada">
              <Eyebrow>Os nove coros</Eyebrow>
            </div>
            <h1 className="anim-entrada [--i:1] mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
              A hierarquia celeste
            </h1>
            <p className="anim-entrada [--i:2] mt-4 max-w-[680px] text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
              A divisão dos anjos em nove coros, agrupados em três hierarquias,
              foi exposta por volta do ano 500 pelo autor conhecido como
              Pseudo-Dionísio Areopagita, na obra <em>A Hierarquia Celeste</em>,
              e retomada por São Tomás de Aquino na <em>Suma Teológica</em> (I,
              q. 108). Não é um dogma definido, mas uma tradição venerável,
              acolhida por muitos santos e doutores da Igreja.
            </p>
          </div>
          {hero && (
            <div className="anim-entrada [--i:2] mx-auto w-full max-w-[400px]">
              <Imagem
                imagem={hero}
                arco
                prioritaria
                posicao="topo"
                sizes="(min-width: 1024px) 400px, (min-width: 768px) 340px, 100vw"
                className="carregando-brilho aspect-[4/5]"
              />
            </div>
          )}
        </header>

        {hierarquias.length === 0 ? (
          <p className="mt-12 text-texto-suave">
            Os coros ainda não foram cadastrados.
          </p>
        ) : (
          <>
            {/* b) Mapa: "escada celeste". */}
            <div className="mt-12 md:mt-16">
              <MapaCoros hierarquias={hierarquias} numeroDe={numeroDe} />
            </div>

            {/* c) Uma seção por coro, com divisor entre hierarquias. */}
            {hierarquias.map((h) => {
              const info = infoHierarquia(h.numero);
              return (
                <section
                  key={h.numero}
                  aria-labelledby={`hierarquia-${h.numero}`}
                >
                  <div
                    {...REVELAR}
                    className="mb-12 mt-20 text-center md:mb-16 md:mt-28"
                  >
                    <Ornamento fio={REVELAR_LINHA} />
                    <h2
                      id={`hierarquia-${h.numero}`}
                      className="mt-5 font-serif text-[32px] font-semibold text-titulo md:text-[40px]"
                    >
                      {info.titulo}
                    </h2>
                    <p className="mt-1 text-[15px] text-texto-suave">
                      {info.curta}
                    </p>
                  </div>
                  <div className="flex flex-col gap-16 md:gap-24">
                    {h.coros.map((c) => {
                      const numero = numeroDe(c.id);
                      return (
                        <SecaoCoro
                          key={c.id}
                          coro={c}
                          numero={numero}
                          hierarquia={info.titulo}
                          inverter={numero % 2 === 0}
                        />
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </>
        )}

        {/* d) Fechamento. */}
        <section
          {...REVELAR}
          aria-labelledby="luz-desce"
          className="mx-auto mt-20 max-w-[760px] rounded-2xl border border-borda bg-superficie-alt px-6 py-10 text-center md:mt-28 md:px-12 md:py-12"
        >
          <Ornamento fio={REVELAR_LINHA} />
          <h2
            id="luz-desce"
            className="mt-5 font-serif text-[28px] font-semibold text-titulo md:text-[34px]"
          >
            A luz desce de coro em coro
          </h2>
          <p className="mx-auto mt-4 max-w-[60ch] font-leitura text-[17px] leading-[1.7] text-texto md:text-[18px]">
            Na corte celeste ninguém guarda a luz para si: os anjos superiores
            iluminam os inferiores, comunicando-lhes o que recebem de Deus (
            <span className="text-[0.9em] text-texto-suave">STh I, q. 106</span>
            ). Assim a luz desce de coro em coro, até o anjo que caminha ao
            nosso lado.
          </p>
          <div className="mt-6">
            <LinkSeta href={`/catequese/${SLUG_NOVE_COROS}`}>
              Aprofundar na catequese: Lição 02
            </LinkSeta>
          </div>
        </section>
      </Container>
    </div>
  );
}
