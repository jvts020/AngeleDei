import type { Metadata } from "next";
import { Eyebrow, LinkSeta } from "@/components/home/Secao";
import { Compartilhar } from "@/components/historias/Compartilhar";
import { TextoOracao } from "@/components/oracoes/TextoOracao";
import { BotaoLembrete } from "@/components/quaresma/BotaoLembrete";
import { CaminhadaQuaresma } from "@/components/quaresma/CaminhadaQuaresma";
import { CoroinhaGuiada } from "@/components/quaresma/CoroinhaGuiada";
import { DiaDaQuaresma } from "@/components/quaresma/DiaDaQuaresma";
import { OracoesQuaresma } from "@/components/quaresma/OracoesQuaresma";
import { Container } from "@/components/ui/Container";
import { Fontes } from "@/components/ui/Fontes";
import { JsonLd } from "@/components/ui/JsonLd";
import Link from "@/components/ui/Link";
import { Ornamento } from "@/components/ui/Ornamento";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { ancoraCoro } from "@/lib/coros-info";
import { jsonLdTrilha } from "@/lib/json-ld";
import { ORACAO_BASE, PASSOS, type Conta } from "@/lib/quaresma";
import { atraso, REVELAR } from "@/lib/revelar";
import { OG_PADRAO, urlAbsoluta } from "@/lib/site";

const TITULO = "Quaresma de São Miguel";
const DESCRICAO =
  "A história da Quaresma de São Miguel, de São Francisco de Assis aos nossos dias, e as orações para rezar todos os dias, de 15 de agosto a 29 de setembro, em português ou latim.";

const FONTES = [
  "São Boaventura, Legenda Maior (Vida de São Francisco), cap. IX, 3: o jejum de quarenta dias em honra de São Miguel, da Assunção à festa do Arcanjo.",
  "São Boaventura, Legenda Maior, cap. XIII, 1–3: a quaresma no monte Alverne e os estigmas, em 1224.",
  "Leão XIII: a oração a São Miguel, mandada rezar depois da Missa rezada a partir de 1886.",
  "São João Paulo II, Regina Caeli de 24 de abril de 1994: convite a rezar a oração a São Miguel.",
  "Catecismo da Igreja Católica, §335: a Igreja celebra a memória de certos anjos (São Miguel, São Gabriel, São Rafael e os Anjos da Guarda).",
].join("\n");

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: TITULO,
    description: DESCRICAO,
    alternates: { canonical: "/quaresma-de-sao-miguel" },
    openGraph: {
      images: OG_PADRAO,
      title: `${TITULO} · história e orações`,
      description: DESCRICAO,
      type: "article",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/quaresma-de-sao-miguel",
    },
  };
}

/** "1 Pai-Nosso e 3 Ave-Marias" a partir das contas do passo. */
function resumoContas(contas: Conta[]): string {
  const partes = (["pai-nosso", "ave-maria", "gloria"] as const)
    .map((c) => {
      const n = contas.filter((x) => x === c).length;
      if (!n) return "";
      const nome = ORACAO_BASE[c].nome;
      return `${n} ${n > 1 ? `${nome}s` : nome}`;
    })
    .filter(Boolean);
  return partes.join(" e ");
}

const COMO_FAZER = [
  {
    titulo: "Acender uma vela abençoada",
    texto:
      "Diante de uma imagem ou estampa de São Miguel Arcanjo, como sinal da oração que sobe a Deus.",
  },
  {
    titulo: "Oferecer uma penitência",
    texto:
      "Durante toda a Quaresma, no espírito de São Francisco: um jejum, uma renúncia ou uma obra de caridade.",
  },
  {
    titulo: "Rezar as orações todos os dias",
    texto:
      "As sete orações abaixo, na ordem, em português ou em latim. Um horário fixo ajuda a perseverar.",
    link: { href: "#oracoes", texto: "Ir para as orações" },
  },
];

const PARAGRAFO =
  "font-leitura text-[17px] leading-[1.8] text-texto md:text-[19px]";

export default function QuaresmaPage() {
  return (
    <>
      <RevelarAoRolar />
      <JsonLd
        dados={jsonLdTrilha([
          { nome: "Início", caminho: "/" },
          { nome: "Orações", caminho: "/oracoes" },
          { nome: TITULO, caminho: "/quaresma-de-sao-miguel" },
        ])}
      />

      {/* Abertura */}
      <section className="bg-fundo-hero pb-14 pt-12 md:pb-20 md:pt-20">
        <Container className="flex flex-col items-center text-center">
          <div className="anim-entrada">
            <Eyebrow>15 de agosto a 29 de setembro</Eyebrow>
          </div>
          <h1 className="anim-entrada [--i:1] mt-3 max-w-[820px] font-serif text-[44px] font-semibold leading-[1.04] text-titulo md:text-[68px]">
            {TITULO}
          </h1>
          <p className="anim-entrada [--i:2] mt-5 max-w-[640px] text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
            Um tempo de oração e penitência na companhia de São Miguel Arcanjo,
            da Assunção de Nossa Senhora à festa dos Arcanjos, como fazia São
            Francisco de Assis.
          </p>
          <div className="anim-entrada [--i:3] mt-7">
            <DiaDaQuaresma />
          </div>
          <div className="anim-entrada [--i:4] relative z-10 mt-7 flex flex-col items-center gap-3 sm:flex-row sm:gap-6">
            <BotaoLembrete url={urlAbsoluta("/quaresma-de-sao-miguel")} />
            <LinkSeta href="#oracoes">Ver as orações</LinkSeta>
          </div>
        </Container>
      </section>

      {/* A história */}
      <section aria-labelledby="historia" className="py-16 md:py-24">
        <Container>
          <div className="mx-auto max-w-[760px]">
            <div {...REVELAR}>
              <Eyebrow>A história</Eyebrow>
              <h2
                id="historia"
                className="mt-2 font-serif text-[32px] font-semibold leading-tight text-titulo md:text-[44px]"
              >
                Uma quaresma com São Miguel
              </h2>
            </div>
            <div {...REVELAR} className="mt-6 flex flex-col gap-5">
              <p className={PARAGRAFO}>
                A Quaresma de São Miguel nasce da vida de São Francisco de
                Assis. Além da Quaresma antes da Páscoa, Francisco fazia ao
                longo do ano outros tempos de jejum e oração, e um deles era em
                honra de São Miguel: quarenta dias entre a Solenidade da
                Assunção de Nossa Senhora, em 15 de agosto, e a festa do
                Arcanjo, em 29 de setembro.
              </p>
              <p className={PARAGRAFO}>
                São Boaventura, seu biógrafo, conta que Francisco tinha um amor
                muito grande pelos anjos e dizia que São Miguel merecia uma
                honra especial, porque é ele quem apresenta as almas a Deus.
              </p>
              <p className={PARAGRAFO}>
                Em 1224, dois anos antes de morrer, Francisco subiu ao monte
                Alverne, na Toscana, com alguns frades, para viver essa quaresma
                em solidão. Por volta da festa da Exaltação da Santa Cruz, em 14
                de setembro, enquanto rezava, viu descer do céu um serafim de
                seis asas e, entre as asas, a figura de um homem crucificado.
                Quando a visão terminou, trazia no corpo as chagas de Cristo: os
                estigmas. Foi durante uma Quaresma de São Miguel que o
                Pobrezinho de Assis ficou mais parecido com o Crucificado.
              </p>
            </div>

            <blockquote
              {...REVELAR}
              className="my-10 border-l-2 border-dourado pl-6 font-serif text-[24px] italic leading-snug text-titulo md:text-[28px]"
            >
              Quem é como Deus?
              <span className="mt-2 block text-sm not-italic tracking-wide text-destaque">
                O significado do nome Miguel
              </span>
            </blockquote>

            <div {...REVELAR} className="flex flex-col gap-5">
              <p className={PARAGRAFO}>
                Séculos depois, a devoção a São Miguel ganhou uma oração que
                hoje faz parte desta quaresma. O Papa Leão XIII compôs a oração
                &ldquo;São Miguel Arcanjo, defendei-nos no combate&rdquo; e, a
                partir de 1886, mandou que fosse rezada depois de cada Missa
                rezada. Em 1994, São João Paulo II pediu aos fiéis que não a
                esquecessem, para obter ajuda na luta contra as forças das
                trevas.
              </p>
              <p className={PARAGRAFO}>
                A Quaresma de São Miguel não é um tempo litúrgico da Igreja, mas
                uma devoção particular, vivida hoje por muitos católicos. Pode
                ser feita também em outra época do ano, por quarenta dias. O que
                importa é o que Francisco buscava no Alverne: rezar mais, fazer
                penitência e entregar-se a Deus, com a ajuda do grande defensor
                do povo de Deus.
              </p>
            </div>
          </div>
        </Container>
      </section>

      {/* Como fazer */}
      <section
        aria-labelledby="como-fazer"
        className="border-y border-borda bg-superficie-alt py-16 md:py-24"
      >
        <Container>
          <div {...REVELAR} className="text-center">
            <Eyebrow>Como fazer</Eyebrow>
            <h2
              id="como-fazer"
              className="mt-2 font-serif text-[32px] font-semibold leading-tight text-titulo md:text-[44px]"
            >
              Para viver a Quaresma
            </h2>
          </div>
          <ol className="mt-10 grid gap-4 md:grid-cols-3 md:gap-5">
            {COMO_FAZER.map((c, i) => (
              <li
                key={c.titulo}
                {...REVELAR}
                style={atraso(i + 1)}
                className="flex gap-4 rounded-xl border border-borda bg-superficie p-6"
              >
                <span className="font-serif text-3xl leading-none text-destaque tabular-nums">
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-serif text-[22px] font-semibold leading-tight text-titulo">
                    {c.titulo}
                  </h3>
                  <p className="mt-1.5 text-[15px] leading-relaxed text-texto-suave">
                    {c.texto}
                  </p>
                  {c.link && (
                    <LinkSeta href={c.link.href} className="mt-1">
                      {c.link.texto}
                    </LinkSeta>
                  )}
                </div>
              </li>
            ))}
          </ol>
          <div
            {...REVELAR}
            className="mx-auto mt-10 max-w-[560px] rounded-xl border border-borda bg-superficie p-6 md:p-8"
          >
            <h3 className="font-serif text-[24px] font-semibold leading-tight text-titulo">
              Sua caminhada
            </h3>
            <p className="mb-5 mt-1 text-sm text-texto-suave">
              Cada dia em que você reza fica marcado em dourado.
            </p>
            <CaminhadaQuaresma />
          </div>
        </Container>
      </section>

      {/* Orações de cada dia */}
      <section
        id="oracoes"
        aria-labelledby="oracoes-titulo"
        className="scroll-mt-20 py-16 md:py-24"
      >
        <Container>
          <div className="mx-auto max-w-[860px]">
            <div {...REVELAR} className="mb-8 text-center">
              <Eyebrow>Todos os dias</Eyebrow>
              <h2
                id="oracoes-titulo"
                className="mt-2 font-serif text-[32px] font-semibold leading-tight text-titulo md:text-[44px]"
              >
                As orações da Quaresma
              </h2>
              <p className="mx-auto mt-3 max-w-[560px] text-base leading-relaxed text-texto-suave md:text-[17px]">
                Rezadas em sequência, diante da vela acesa e da imagem de São
                Miguel.
              </p>
            </div>
            <OracoesQuaresma />
          </div>
        </Container>
      </section>

      {/* Coroinha guiada (devoção complementar) */}
      <section
        id="coroinha"
        aria-labelledby="coroinha-titulo"
        className="scroll-mt-20 border-t border-borda bg-fundo-hero py-16 md:py-24"
      >
        <Container>
          <div className="mx-auto max-w-[920px]">
            <div {...REVELAR} className="mb-8 text-center">
              <Eyebrow>Para ir além</Eyebrow>
              <h2
                id="coroinha-titulo"
                className="mt-2 font-serif text-[32px] font-semibold leading-tight text-titulo md:text-[44px]"
              >
                Coroinha de São Miguel
              </h2>
              <p className="mx-auto mt-3 max-w-[560px] text-base leading-relaxed text-texto-suave md:text-[17px]">
                Uma saudação a cada um dos nove coros dos anjos, rezada passo a
                passo. Concluí-la também marca o dia na sua caminhada.
              </p>
            </div>
            <CoroinhaGuiada />

            {/* Texto completo: para quem prefere ler, e para buscadores. */}
            <details className="group mt-6 rounded-xl border border-borda bg-superficie">
              <summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 font-semibold text-titulo hover:text-destaque [&::-webkit-details-marker]:hidden">
                Ver o texto completo da Coroinha
                <svg
                  aria-hidden="true"
                  width="20"
                  height="20"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className="shrink-0 text-destaque transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
                >
                  <path d="M6 9l6 6 6-6" />
                </svg>
              </summary>
              <ol className="flex flex-col gap-6 border-t border-borda px-5 py-6 md:px-8">
                {PASSOS.map((p) => (
                  <li key={p.id}>
                    <p className="text-xs font-semibold uppercase tracking-[2px] text-destaque">
                      {p.eyebrow}
                    </p>
                    <h3 className="mt-1 font-serif text-[22px] font-semibold text-titulo">
                      {p.coro ? (
                        <Link
                          href={`/coros#${ancoraCoro(p.coro)}`}
                          className="hover:text-destaque"
                        >
                          {p.titulo}
                        </Link>
                      ) : (
                        p.titulo
                      )}
                    </h3>
                    <p className="mt-2 whitespace-pre-line font-serif text-[19px] leading-relaxed text-texto">
                      <TextoOracao texto={p.texto} />
                    </p>
                    {p.contas.length > 0 && (
                      <p className="mt-1 text-sm text-texto-suave">
                        {resumoContas(p.contas)}.
                      </p>
                    )}
                  </li>
                ))}
              </ol>
            </details>

            <div className="mt-10 flex flex-col items-center gap-6 text-center">
              <Ornamento />
              <Compartilhar titulo={`${TITULO}: vamos rezar juntos`} />
            </div>

            <div className="mx-auto mt-10 max-w-[720px]">
              <Fontes texto={FONTES} />
            </div>
          </div>
        </Container>
      </section>
    </>
  );
}
