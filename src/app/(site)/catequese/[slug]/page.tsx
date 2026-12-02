import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { notFound } from "next/navigation";
import { numeroLicao } from "@/components/catequese/CardLicao";
import { CorosHierarquias } from "@/components/catequese/CorosHierarquias";
import { NavLicoes } from "@/components/catequese/NavLicoes";
import { BarraLeitura } from "@/components/historias/BarraLeitura";
import { Compartilhar } from "@/components/historias/Compartilhar";
import { Container } from "@/components/ui/Container";
import { Fontes } from "@/components/ui/Fontes";
import { Markdown } from "@/components/ui/Markdown";
import { temMarcador } from "@/components/ui/markdown/Licao";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { SLUG_NOVE_COROS } from "@/lib/catequese-regras";
import { catequesePorSlug, catequesesLista } from "@/lib/dados/catequeses";
import { corosPorHierarquia } from "@/lib/dados/coros";
import { urlImagem } from "@/lib/dados/imagens";
import { JsonLd } from "@/components/ui/JsonLd";
import { jsonLdArtigo } from "@/lib/json-ld";
import { REVELAR } from "@/lib/revelar";

const CATECISMO_URL =
  "https://www.vatican.va/archive/cathechism_po/index_new/prima-parte_po.html";

// Pré-gera as lições publicadas; novas são geradas no primeiro acesso.
export async function generateStaticParams() {
  const licoes = await catequesesLista();
  // cacheComponents exige ao menos um parâmetro; "_" cai no notFound().
  return (licoes.length ? licoes.map((l) => l.slug) : ["_"]).map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/catequese/[slug]">): Promise<Metadata> {
  const licao = await catequesePorSlug((await params).slug);
  if (!licao) return { title: "Lição não encontrada" };
  const descricao =
    licao.resumo ?? `${licao.titulo}: catequese sobre os Santos Anjos.`;
  return {
    title: `${licao.titulo} · Catequese`,
    description: descricao,
    alternates: { canonical: `/catequese/${licao.slug}` },
    openGraph: {
      title: licao.titulo,
      description: descricao,
      type: "article",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: `/catequese/${licao.slug}`,
      modifiedTime: licao.atualizado_em,
      images: licao.capa
        ? [
            {
              url: urlImagem(licao.capa.storage_path),
              alt: licao.capa.alt,
              ...(licao.capa.largura && licao.capa.altura
                ? { width: licao.capa.largura, height: licao.capa.altura }
                : {}),
            },
          ]
        : OG_PADRAO,
    },
  };
}

export default async function LicaoPage({
  params,
}: PageProps<"/catequese/[slug]">) {
  const { slug } = await params;
  const [licao, licoes] = await Promise.all([
    catequesePorSlug(slug),
    catequesesLista(),
  ]);
  if (!licao) notFound();

  const indice = licoes.findIndex((l) => l.id === licao.id);
  const posicao = indice + 1;
  const total = licoes.length;
  const anterior = indice > 0 ? licoes[indice - 1] : null;
  const proxima = indice >= 0 && indice < total - 1 ? licoes[indice + 1] : null;
  const temTexto = licao.corpo_md.trim().length > 0;
  // Marcador <!-- coros --> no texto: o bloco das hierarquias entra ali.
  const corosNoMarcador = temTexto && temMarcador(licao.corpo_md, "coros");
  const hierarquias =
    licao.slug === SLUG_NOVE_COROS ? await corosPorHierarquia() : [];
  const referencias = licao.referencias_cic?.trim() || "§328–336";

  const jsonLd = jsonLdArtigo({
    caminho: `/catequese/${licao.slug}`,
    titulo: licao.titulo,
    descricao: licao.resumo,
    publicado: licao.criado_em,
    modificado: licao.atualizado_em,
    imagem: licao.capa ? urlImagem(licao.capa.storage_path) : null,
    trilha: [
      { nome: "Início", caminho: "/" },
      { nome: "Catequese", caminho: "/catequese" },
      { nome: licao.titulo, caminho: `/catequese/${licao.slug}` },
    ],
  });

  return (
    <>
      <RevelarAoRolar />
      <BarraLeitura alvoId="leitura" />
      <JsonLd dados={jsonLd} />

      {/* Topo escuro (fixo nos dois temas) com o percurso N/T. */}
      <section className="bg-noite py-12 text-rodape-titulo md:pb-[72px] md:pt-14">
        <Container className="flex flex-col gap-4">
          <p className="anim-entrada text-xs font-semibold uppercase tracking-[3px] text-noite-destaque md:text-[13px]">
            Catequese · Lição {posicao} de {total}
          </p>
          <h1 className="anim-entrada [--i:1] font-serif text-[40px] font-semibold leading-[1.06] md:text-[64px] md:leading-[1.04]">
            {licao.titulo}
          </h1>
          {licao.resumo && (
            <p className="anim-entrada [--i:2] max-w-[720px] text-[17px] leading-relaxed text-rodape-texto md:text-[19px]">
              {licao.resumo}
            </p>
          )}
          <div
            role="progressbar"
            aria-label="Progresso no percurso da catequese"
            aria-valuemin={0}
            aria-valuemax={total}
            aria-valuenow={posicao}
            aria-valuetext={`Lição ${posicao} de ${total}`}
            className="anim-entrada [--i:3] mt-3 h-1.5 max-w-[420px] overflow-hidden rounded-full bg-noite-borda"
          >
            <div
              className="h-full rounded-full bg-dourado"
              style={{ width: `${total ? (posicao / total) * 100 : 0}%` }}
            />
          </div>
        </Container>
      </section>

      <Container className="flex flex-col gap-10 py-10 md:pb-24 md:pt-14 lg:flex-row lg:items-start lg:gap-12">
        <NavLicoes licoes={licoes} atual={licao.slug} />

        <div
          id="leitura"
          className="flex min-w-0 max-w-[720px] flex-1 flex-col gap-10"
        >
          {temTexto ? (
            // Bloco dos coros entra no marcador <!-- coros --> do texto;
            // sem o marcador, vai para o fim (abaixo).
            <Markdown
              variante="licao"
              insercoes={
                corosNoMarcador
                  ? { coros: <CorosHierarquias hierarquias={hierarquias} /> }
                  : undefined
              }
            >
              {licao.corpo_md}
            </Markdown>
          ) : (
            <p className="py-6 text-center font-serif text-xl italic text-texto-suave">
              O texto desta lição está sendo preparado.
            </p>
          )}

          {hierarquias.length > 0 && !corosNoMarcador && (
            <CorosHierarquias hierarquias={hierarquias} />
          )}

          {licao.fontes && <Fontes texto={licao.fontes} />}

          <aside
            {...REVELAR}
            aria-labelledby="catecismo"
            className="flex flex-col gap-2 rounded-[14px] bg-superficie-alt px-7 py-7 md:px-8"
          >
            <h2
              id="catecismo"
              className="text-xs font-semibold uppercase tracking-[2px] text-destaque"
            >
              O que diz o Catecismo
            </h2>
            <p className="font-serif text-[21px] leading-normal text-texto">
              Esta lição se apoia no Catecismo da Igreja Católica, {referencias}
              .
            </p>
            <a
              href={CATECISMO_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex min-h-11 items-center gap-1.5 self-start text-sm font-semibold text-destaque underline decoration-destaque/40 underline-offset-4 hover:decoration-destaque"
            >
              Ler o Catecismo no site do Vaticano
              <span aria-hidden="true">↗</span>
              <span className="sr-only">(abre em nova aba)</span>
            </a>
          </aside>

          <div {...REVELAR}>
            <Compartilhar titulo={licao.titulo} />
          </div>

          {(anterior || proxima) && (
            <nav
              aria-label="Lição anterior e próxima"
              className="flex flex-wrap items-center justify-between gap-4 border-t border-borda pt-7"
            >
              {anterior ? (
                <Link
                  href={`/catequese/${anterior.slug}`}
                  className="inline-flex min-h-11 items-center font-semibold text-titulo hover:text-destaque"
                >
                  <span aria-hidden="true">←&nbsp;</span>
                  <span className="sr-only">Anterior: </span>
                  {numeroLicao(indice)} · {anterior.titulo}
                </Link>
              ) : (
                <span />
              )}
              {proxima && (
                <Link
                  href={`/catequese/${proxima.slug}`}
                  className="inline-flex min-h-12 items-center rounded-full bg-titulo px-6 font-semibold text-superficie transition-colors hover:bg-titulo/90"
                >
                  <span className="sr-only">Próxima: </span>
                  {numeroLicao(posicao + 1)} · {proxima.titulo}
                  <span aria-hidden="true">&nbsp;→</span>
                </Link>
              )}
            </nav>
          )}
        </div>
      </Container>
    </>
  );
}
