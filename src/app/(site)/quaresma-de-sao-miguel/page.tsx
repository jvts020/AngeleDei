import type { Metadata } from "next";
import { Eyebrow, LinkSeta } from "@/components/home/Secao";
import { Compartilhar } from "@/components/historias/Compartilhar";
import { TextoOracao } from "@/components/oracoes/TextoOracao";
import { CoroinhaGuiada } from "@/components/quaresma/CoroinhaGuiada";
import { DiaDaQuaresma } from "@/components/quaresma/DiaDaQuaresma";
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
import { OG_PADRAO } from "@/lib/site";

const TITULO = "Quaresma de São Miguel";
const DESCRICAO =
  "Um tempo de oração com São Miguel Arcanjo, da Assunção (15 de agosto) à festa dos Arcanjos (29 de setembro), com a Coroinha de São Miguel rezada passo a passo.";

const FONTES = [
  "São Boaventura, Legenda Maior (Vida de São Francisco), cap. XIII, 1–3: a quaresma em honra de São Miguel no monte Alverne e os estigmas, em 1224.",
  "Catecismo da Igreja Católica, §335: a Igreja celebra a memória de certos anjos (São Miguel, São Gabriel, São Rafael e os Anjos da Guarda).",
].join("\n");

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: TITULO,
    description: DESCRICAO,
    alternates: { canonical: "/quaresma-de-sao-miguel" },
    openGraph: {
      images: OG_PADRAO,
      title: `${TITULO} · Coroinha guiada`,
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

const COMO_VIVER = [
  {
    titulo: "Rezar todos os dias",
    texto:
      "A Coroinha de São Miguel, abaixo, ou ao menos a Oração a São Miguel Arcanjo. Um horário fixo ajuda a perseverar.",
    link: { href: "/oracoes/sao-miguel-arcanjo", texto: "Oração a São Miguel" },
  },
  {
    titulo: "Oferecer um sacrifício",
    texto:
      "No espírito de São Francisco: um jejum, uma renúncia ou uma obra de caridade, oferecidos a Deus com São Miguel.",
  },
  {
    titulo: "Aproximar-se dos sacramentos",
    texto:
      "Uma boa confissão e a Eucaristia, especialmente na festa dos Arcanjos, em 29 de setembro.",
    link: { href: "/catequese/os-tres-arcanjos", texto: "Os três arcanjos" },
  },
];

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
            Um tempo de oração na companhia de São Miguel Arcanjo, da Assunção
            de Nossa Senhora à festa dos Arcanjos, como fazia São Francisco de
            Assis.
          </p>
          <div className="anim-entrada [--i:3] mt-7">
            <DiaDaQuaresma />
          </div>
          <a
            href="#coroinha"
            className="anim-entrada [--i:4] mt-7 inline-flex min-h-12 items-center rounded-full bg-dourado px-7 text-[15px] font-semibold text-sobre-dourado transition duration-200 hover:brightness-105 active:scale-[0.98]"
          >
            Rezar a Coroinha agora
          </a>
        </Container>
      </section>

      {/* O que é */}
      <section className="py-16 md:py-24">
        <Container className="grid gap-12 md:grid-cols-[1.1fr_1fr] md:gap-16">
          <div {...REVELAR}>
            <Eyebrow>O que é</Eyebrow>
            <h2 className="mt-2 font-serif text-[32px] font-semibold leading-tight text-titulo md:text-[44px]">
              Uma quaresma com São Miguel
            </h2>
            <div className="mt-5 flex flex-col gap-4 font-leitura text-[17px] leading-[1.75] text-texto md:text-[18px]">
              <p>
                A Quaresma de São Miguel é um tempo de oração e penitência que
                vai da Solenidade da Assunção de Nossa Senhora, em 15 de agosto,
                até a festa de São Miguel, São Gabriel e São Rafael, em 29 de
                setembro.
              </p>
              <p>
                Não é um tempo litúrgico da Igreja, mas uma devoção que nasce de
                São Francisco de Assis. Ele costumava jejuar quarenta dias em
                honra de São Miguel. Em 1224, dois anos antes de morrer, fez
                essa quaresma no monte Alverne, e ali recebeu os estigmas, por
                volta da festa da Exaltação da Santa Cruz. Quem conta é São
                Boaventura, na <em>Legenda Maior</em>.
              </p>
            </div>
          </div>

          <div {...REVELAR} style={atraso(1)}>
            <Eyebrow>Como viver</Eyebrow>
            <ol className="mt-4 flex flex-col gap-4">
              {COMO_VIVER.map((c, i) => (
                <li
                  key={c.titulo}
                  className="flex gap-4 rounded-xl border border-borda bg-superficie p-5"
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
          </div>
        </Container>
      </section>

      {/* Coroinha guiada */}
      <section
        id="coroinha"
        aria-label="Coroinha de São Miguel"
        className="scroll-mt-20 pb-16 md:pb-24"
      >
        <Container className="max-w-[920px]">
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
            <Compartilhar titulo={`${TITULO}: reze a Coroinha comigo`} />
          </div>

          <div className="mx-auto mt-10 max-w-[720px]">
            <Fontes texto={FONTES} />
          </div>
        </Container>
      </section>
    </>
  );
}
