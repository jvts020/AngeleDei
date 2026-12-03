import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import { Container } from "@/components/ui/Container";
import Link from "@/components/ui/Link";
import { CatequeseLista } from "@/components/home/CatequeseLista";
import { CorosFaixa } from "@/components/home/CorosFaixa";
import { FestasCalendario } from "@/components/home/FestasCalendario";
import { HeroFigura } from "@/components/home/HeroFigura";
import { HistoriasDestaque } from "@/components/home/HistoriasDestaque";
import { NewsletterForm } from "@/components/home/NewsletterForm";
import { OracaoDoDia } from "@/components/home/OracaoDoDia";
import {
  escolherPerguntas,
  PerguntasFrequentes,
} from "@/components/home/PerguntasFrequentes";
import { ESPACO_SECAO } from "@/components/home/Secao";
import { Imagem } from "@/components/ui/Imagem";
import { JsonLd } from "@/components/ui/JsonLd";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { catequesesLista } from "@/lib/dados/catequeses";
import { corosPorHierarquia } from "@/lib/dados/coros";
import { anoDosAnjos } from "@/lib/dados/festas";
import { historiasDestaque } from "@/lib/dados/historias";
import { imagemPorChave } from "@/lib/dados/imagens";
import { oracaoDoDia } from "@/lib/dados/oracoes";
import { perguntasPublicadas } from "@/lib/dados/perguntas";
import { jsonLdSite } from "@/lib/json-ld";

const TITULO = "AngeleDei · Os Santos Anjos na fé católica";
const DESCRICAO =
  "Histórias dos santos com seus anjos da guarda, catequeses fiéis ao Magistério e orações para viver na companhia dos Santos Anjos.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: { absolute: TITULO },
    description: DESCRICAO,
    alternates: { canonical: "/" },
    openGraph: {
      images: OG_PADRAO,
      url: "/",
      title: TITULO,
      description: DESCRICAO,
      siteName: "AngeleDei",
      locale: "pt_BR",
      type: "website",
    },
  };
}

// Home (docs/mockup/Main.dc.html e Mobile.dc.html).
// Ordem: Hero → Oração do Dia → Histórias → Catequese → Perguntas → Coros →
// Festas + Newsletter.
// Cada seção some se a consulta vier vazia.
export default async function Home() {
  const [hero, oracao, historias, licoes, hierarquias, ano, todasPerguntas] =
    await Promise.all([
      imagemPorChave("hero-home2"),
      oracaoDoDia(),
      historiasDestaque(4),
      catequesesLista(),
      corosPorHierarquia(),
      anoDosAnjos(),
      perguntasPublicadas(),
    ]);
  const perguntas = escolherPerguntas(todasPerguntas);

  return (
    <>
      {/* Seções e cards aparecem ao entrar na tela (só transform/opacity). */}
      <RevelarAoRolar />
      <JsonLd dados={jsonLdSite(DESCRICAO)} />
      <section className="overflow-hidden bg-fundo-hero pb-12 pt-7 text-texto md:pb-24 md:pt-16 lg:pb-20 lg:pt-12">
        <Container className="flex flex-col gap-4 md:flex-row md:flex-wrap md:items-center md:gap-16">
          <div className="flex flex-col gap-4 md:flex-[1_1_520px] md:gap-6">
            <span className="anim-entrada [--i:1] text-[11px] uppercase tracking-[2.5px] text-destaque md:text-[13px] md:tracking-[3px]">
              A fé católica sobre os anjos
            </span>
            <h1 className="anim-entrada [--i:2] m-0 font-serif text-[42px] font-semibold text-titulo leading-[1.05] md:text-[56px] lg:text-[72px] lg:leading-[1.02]">
              Ao seu lado, desde o primeiro dia.
            </h1>
            <p className="anim-entrada [--i:3] m-0 hidden max-w-[560px] text-[19px] leading-[1.6] text-texto-suave md:block">
              Histórias dos santos com seus anjos da guarda, catequeses fiéis ao
              Magistério e orações para viver na companhia dos Santos Anjos.
            </p>
            <div className="anim-entrada [--i:4] flex flex-col gap-3.5 md:mt-2 md:flex-row md:flex-wrap">
              <Link
                href="/historias"
                // Botão sobe 2px com sombra dourada; volta ao clicar.
                className="rounded-full bg-dourado px-[22px] py-3.5 text-center text-[15px] font-semibold text-sobre-dourado transition duration-200 ease-out hover:shadow-[0_10px_24px_-10px] hover:shadow-dourado hover:brightness-105 focus-visible:shadow-[0_10px_24px_-10px] focus-visible:shadow-dourado motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5 motion-safe:active:translate-y-0 active:scale-[0.98] md:px-[26px] md:py-[15px]"
              >
                Ler as histórias
              </Link>
              <Link
                href="/catequese"
                className="hidden rounded-full border border-titulo/30 px-[26px] py-[15px] text-[15px] font-medium text-titulo transition duration-200 ease-out hover:border-destaque hover:bg-destaque/5 hover:text-destaque motion-safe:hover:-translate-y-0.5 motion-safe:focus-visible:-translate-y-0.5 motion-safe:active:translate-y-0 active:scale-[0.98] md:inline-block"
              >
                Começar a catequese
              </Link>
            </div>
          </div>

          {/*
          Sem fade na figura: a imagem é o LCP. No desktop a largura do arco é
          limitada pela altura da tela (arco 3:4 cabe em 100svh − 22rem), para
          o início da próxima seção aparecer na primeira tela.
        */}
          <figure className="order-first m-0 flex flex-col gap-3.5 md:order-none md:flex-[1_1_420px] lg:max-w-[max(18rem,calc((100svh_-_22rem)_*_0.75))]">
            <HeroFigura>
              {hero ? (
                <Imagem
                  imagem={hero}
                  arco
                  preload
                  quality={70}
                  sizes="(min-width: 1024px) 560px, (min-width: 768px) 90vw, calc(100vw - 2.5rem)"
                  className="carregando-brilho aspect-[4/5] border border-borda md:aspect-[3/4]"
                />
              ) : (
                // Sem imagem "hero-home" no banco: placeholder no formato do mockup.
                <div
                  aria-hidden="true"
                  className="aspect-[4/5] rounded-[180px_180px_12px_12px] border border-borda bg-superficie-alt md:aspect-[3/4] md:rounded-[220px_220px_12px_12px]"
                />
              )}
            </HeroFigura>
            <figcaption className="hidden text-center font-serif text-xl italic text-destaque md:block">
              “Aos seus anjos ele mandou que te guardem em todos os teus
              caminhos.”{" "}
              <span className="whitespace-nowrap">—&nbsp;Sl 91,11</span>
            </figcaption>
          </figure>
        </Container>
      </section>
      {oracao && <OracaoDoDia oracao={oracao} />}
      {/* Histórias, Catequese e Perguntas dividem o mesmo fundo: o espaço entre elas é o gap. */}
      {(historias.length > 0 || licoes.length > 0 || perguntas.length > 0) && (
        <div className={`${ESPACO_SECAO} flex flex-col gap-[72px] md:gap-28`}>
          {historias.length > 0 && <HistoriasDestaque historias={historias} />}
          {licoes.length > 0 && <CatequeseLista licoes={licoes} />}
          {perguntas.length > 0 && (
            <PerguntasFrequentes perguntas={perguntas} />
          )}
        </div>
      )}
      {hierarquias.length > 0 && <CorosFaixa hierarquias={hierarquias} />}

      {/* Festas + Newsletter: lado a lado no desktop, empilhados no celular. */}
      <section aria-label="Festas e newsletter" className={ESPACO_SECAO}>
        <Container className="flex flex-col gap-5 md:flex-row md:flex-wrap md:gap-7">
          {ano.festas.length > 0 && (
            <FestasCalendario festas={ano.festas.slice(0, 3)} />
          )}
          <NewsletterForm />
        </Container>
      </section>
    </>
  );
}
