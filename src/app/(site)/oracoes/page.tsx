import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import { Eyebrow, LinkSeta } from "@/components/home/Secao";
import { CardOracao } from "@/components/oracoes/CardOracao";
import { TextoOracao } from "@/components/oracoes/TextoOracao";
import { RedirecionarHash } from "@/components/oracoes/RedirecionarHash";
import { Container } from "@/components/ui/Container";
import { Ornamento } from "@/components/ui/Ornamento";
import { Busca } from "@/components/ui/Busca";
import Link from "@/components/ui/Link";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { GRUPO_BUSCA, itemBusca, OCULTAR_NA_BUSCA } from "@/lib/busca";
import {
  oracaoDoDia,
  oracoesPublicadas,
  type Oracao,
} from "@/lib/dados/oracoes";
import {
  CATEGORIAS_ORACAO,
  ehVersaoLatim,
  INFO_CATEGORIA,
} from "@/lib/oracoes-regras";
import { atraso, REVELAR, REVELAR_LINHA } from "@/lib/revelar";

const DESCRICAO =
  "Orações tradicionais da Igreja aos Santos Anjos e ao anjo da guarda, para rezar todos os dias.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Orações aos Santos Anjos",
    description: DESCRICAO,
    alternates: { canonical: "/oracoes" },
    openGraph: {
      images: OG_PADRAO,
      title: "Rezar com os anjos",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/oracoes",
    },
  };
}

/** Seções na ordem das categorias; sem categoria → "Outras orações" no fim. */
function agrupar(oracoes: Oracao[]) {
  const secoes: { id: string; titulo: string; oracoes: Oracao[] }[] = [
    ...CATEGORIAS_ORACAO.map((c) => ({
      id: c,
      titulo: INFO_CATEGORIA[c].secao,
      oracoes: oracoes.filter((o) => o.categoria === c),
    })),
    {
      id: "outras",
      titulo: "Outras orações",
      oracoes: oracoes.filter((o) => !o.categoria),
    },
  ];
  return secoes.filter((s) => s.oracoes.length > 0);
}

export default async function OracoesPage() {
  const [oracoes, doDia] = await Promise.all([
    oracoesPublicadas(),
    oracaoDoDia(),
  ]);
  // Versões em latim não ganham cartão próprio: o cartão em português leva
  // o selo "também em latim".
  const secundarias = new Set(
    oracoes.filter((o) => ehVersaoLatim(o, oracoes)).map((o) => o.slug),
  );
  // Versão em latim de cada par, para a busca achar também o texto latino.
  const latim = new Map(
    oracoes.filter((o) => secundarias.has(o.slug)).map((o) => [o.slug, o]),
  );
  const secoes = agrupar(oracoes.filter((o) => !secundarias.has(o.slug)));

  return (
    <div data-busca-raiz className="pb-16 pt-12 md:pb-24 md:pt-20">
      <RevelarAoRolar />
      <RedirecionarHash slugs={oracoes.map((o) => o.slug)} />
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
            <Busca
              rotulo="Buscar orações"
              placeholder="Buscar por nome ou trecho da oração"
              singular="oração"
              plural="orações"
              className="anim-entrada [--i:3] mx-auto mt-10 flex max-w-[880px] flex-col items-center text-center md:mt-12 [&>[role=search]]:w-full"
            />

            {/* Destaque: a mesma oração do dia da home. */}
            {doDia && (
              <section
                {...OCULTAR_NA_BUSCA}
                aria-labelledby="oracao-do-dia"
                className="anim-entrada [--i:4] mx-auto mt-8 max-w-[880px] rounded-2xl border border-borda bg-superficie-alt px-6 py-10 text-center md:mt-16 md:px-14 md:py-14"
              >
                <Ornamento fio={{ ...REVELAR_LINHA, style: atraso(2) }} />
                <p className="mt-6 text-xs font-semibold uppercase tracking-[3px] text-destaque">
                  Oração do dia
                </p>
                <h2
                  id="oracao-do-dia"
                  className="mt-3 font-serif text-[28px] font-semibold leading-tight text-titulo md:text-[34px]"
                >
                  {doDia.titulo}
                </h2>
                <p className="mx-auto mt-6 max-w-[640px] whitespace-pre-line font-serif text-[19px] leading-relaxed text-texto md:text-[22px]">
                  <TextoOracao texto={doDia.texto} />
                </p>
                {doDia.origem && (
                  <p className="mt-4 font-serif text-[15px] italic text-texto-suave">
                    — {doDia.origem}
                  </p>
                )}
                <div className="mt-6">
                  <LinkSeta href={`/oracoes/${doDia.slug}`}>
                    Abrir oração
                  </LinkSeta>
                </div>
              </section>
            )}

            {/* Destaque: Coroinha guiada (Quaresma de São Miguel). */}
            <Link
              {...OCULTAR_NA_BUSCA}
              href="/quaresma-de-sao-miguel#coroinha"
              className="group anim-entrada [--i:5] mx-auto mt-6 flex max-w-[880px] items-center justify-between gap-5 rounded-2xl border border-borda bg-superficie px-6 py-5 transition duration-200 hover:border-destaque md:px-8"
            >
              <span>
                <span className="block text-xs font-semibold uppercase tracking-[2.5px] text-destaque">
                  Oração guiada · Quaresma de São Miguel
                </span>
                <span className="mt-1 block font-serif text-[24px] font-semibold leading-tight text-titulo transition-colors group-hover:text-destaque md:text-[28px]">
                  Rezar a Coroinha de São Miguel
                </span>
                <span className="mt-1 block text-[15px] text-texto-suave">
                  Os nove coros, passo a passo, no seu ritmo.
                </span>
              </span>
              <span
                aria-hidden="true"
                className="shrink-0 text-2xl text-destaque transition-transform duration-200 motion-safe:group-hover:translate-x-1"
              >
                →
              </span>
            </Link>

            {/* Orações por categoria. */}
            {secoes.map((s) => (
              <section
                key={s.id}
                {...GRUPO_BUSCA}
                aria-labelledby={`categoria-${s.id}`}
                className="mx-auto mt-16 max-w-[880px] md:mt-20"
              >
                <h2
                  {...REVELAR}
                  id={`categoria-${s.id}`}
                  className="font-serif text-[28px] font-semibold text-titulo md:text-[34px]"
                >
                  {s.titulo}
                </h2>
                <ul className="mt-6 grid gap-4 md:grid-cols-2 md:gap-5">
                  {s.oracoes.map((o, i) => (
                    <li
                      key={o.id}
                      {...REVELAR}
                      {...itemBusca(
                        o.titulo,
                        o.texto,
                        o.origem,
                        latim.get(o.par_slug ?? "")?.titulo,
                        latim.get(o.par_slug ?? "")?.texto,
                      )}
                      style={atraso(i + 1)}
                    >
                      <CardOracao
                        oracao={o}
                        selo={
                          o.par_slug && secundarias.has(o.par_slug)
                            ? "também em latim"
                            : undefined
                        }
                      />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </>
        )}
      </Container>
    </div>
  );
}
