import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import Link from "@/components/ui/Link";
import { notFound } from "next/navigation";
import { LinkSeta } from "@/components/home/Secao";
import { AcoesOracao } from "@/components/oracoes/AcoesOracao";
import { CardOracao } from "@/components/oracoes/CardOracao";
import { TextoOracao } from "@/components/oracoes/TextoOracao";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { catequesesLista } from "@/lib/dados/catequeses";
import { historiaPorSlug } from "@/lib/dados/historias";
import { oracaoPorSlug, oracoesPublicadas } from "@/lib/dados/oracoes";
import { textoParaCopiar } from "@/lib/oracao-texto";
import {
  INFO_CATEGORIA,
  ehVersaoLatim,
  rotuloDoPar,
  descricaoOracao,
} from "@/lib/oracoes-regras";
import { jsonLdTrilha } from "@/lib/json-ld";
import { atraso, REVELAR } from "@/lib/revelar";

// Pré-gera as orações publicadas; novas são geradas no primeiro acesso.
export async function generateStaticParams() {
  const oracoes = await oracoesPublicadas();
  // cacheComponents exige ao menos um parâmetro; "_" cai no notFound().
  return (oracoes.length ? oracoes.map((o) => o.slug) : ["_"]).map((slug) => ({
    slug,
  }));
}

export async function generateMetadata({
  params,
}: PageProps<"/oracoes/[slug]">): Promise<Metadata> {
  const oracao = await oracaoPorSlug((await params).slug);
  if (!oracao) return { title: "Oração não encontrada" };

  const descricao = descricaoOracao(oracao.texto);
  return {
    title: oracao.titulo,
    description: descricao,
    alternates: { canonical: `/oracoes/${oracao.slug}` },
    openGraph: {
      images: OG_PADRAO,
      title: oracao.titulo,
      description: descricao,
      type: "article",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: `/oracoes/${oracao.slug}`,
    },
  };
}

/** Página relacionada à categoria (lição ou história), se publicada. */
async function relacionado(
  href: string,
): Promise<{ href: string; texto: string } | null> {
  const slug = href.split("/")[2] ?? "";
  if (href.startsWith("/catequese/")) {
    const licao = (await catequesesLista()).find((l) => l.slug === slug);
    return licao
      ? { href, texto: `Aprofundar na catequese: ${licao.titulo}` }
      : null;
  }
  if (href.startsWith("/historias/")) {
    const historia = await historiaPorSlug(slug);
    return historia
      ? { href, texto: `Ler a história: ${historia.titulo}` }
      : null;
  }
  return null;
}

export default async function OracaoPage({
  params,
}: PageProps<"/oracoes/[slug]">) {
  const { slug } = await params;
  const [oracao, todas] = await Promise.all([
    oracaoPorSlug(slug),
    oracoesPublicadas(),
  ]);
  if (!oracao) notFound();

  const info = oracao.categoria ? INFO_CATEGORIA[oracao.categoria] : null;
  const leitura = info ? await relacionado(info.relacionado) : null;
  // Mesma oração em outra língua (par_slug), se estiver publicada.
  const par = oracao.par_slug
    ? todas.find((o) => o.slug === oracao.par_slug)
    : undefined;

  // Outras orações: primeiro as da mesma categoria, depois as demais (sem o
  // par e sem as versões em latim, que não têm cartão próprio).
  const outras = todas
    .filter(
      (o) =>
        o.id !== oracao.id && o.slug !== par?.slug && !ehVersaoLatim(o, todas),
    )
    .sort(
      (a, b) =>
        Number(b.categoria === oracao.categoria) -
        Number(a.categoria === oracao.categoria),
    )
    .slice(0, 3);

  return (
    <>
      <RevelarAoRolar />
      <JsonLd
        dados={jsonLdTrilha([
          { nome: "Início", caminho: "/" },
          { nome: "Orações", caminho: "/oracoes" },
          { nome: oracao.titulo, caminho: `/oracoes/${oracao.slug}` },
        ])}
      />
      <article className="pb-16 pt-10 md:pb-24 md:pt-14">
        <Container>
          <nav
            aria-label="Trilha"
            className="mb-10 text-sm text-texto-suave md:mb-14"
          >
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-destaque">
                  Início
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/oracoes" className="hover:text-destaque">
                  Orações
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-texto">
                {oracao.titulo}
              </li>
            </ol>
          </nav>

          <header className="mx-auto max-w-[760px] text-center">
            <p className="anim-entrada text-xs font-semibold uppercase tracking-[3px] text-destaque md:text-[13px]">
              {info ? `Oração · ${info.rotulo}` : "Oração"}
            </p>
            <h1 className="anim-entrada [--i:1] mt-3 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[60px]">
              {oracao.titulo}
            </h1>
          </header>

          <div className="anim-entrada [--i:2] mx-auto mt-10 max-w-[640px] text-center md:mt-12">
            <p className="whitespace-pre-line font-serif text-[21px] leading-relaxed text-texto md:text-[26px]">
              <TextoOracao texto={oracao.texto} />
            </p>
            {oracao.origem && (
              <p className="mt-6 font-serif text-[16px] italic text-texto-suave md:text-[17px]">
                — {oracao.origem}
              </p>
            )}
          </div>

          <div className="anim-entrada [--i:3] mt-10 md:mt-12">
            <AcoesOracao
              titulo={oracao.titulo}
              texto={textoParaCopiar(oracao)}
            />
          </div>

          {(par || leitura) && (
            <ul
              {...REVELAR}
              aria-label="Relacionados"
              className="mx-auto mt-10 flex max-w-[640px] flex-col items-center gap-1 border-t border-borda pt-8 text-center md:mt-12"
            >
              {par && (
                <li>
                  <LinkSeta href={`/oracoes/${par.slug}`}>
                    {rotuloDoPar(par)}
                  </LinkSeta>
                </li>
              )}
              {leitura && (
                <li>
                  <LinkSeta href={leitura.href}>{leitura.texto}</LinkSeta>
                </li>
              )}
            </ul>
          )}
        </Container>
      </article>

      {outras.length > 0 && (
        <section
          aria-labelledby="outras-oracoes"
          className="bg-superficie-alt py-16 md:py-[72px]"
        >
          <Container>
            <h2
              {...REVELAR}
              id="outras-oracoes"
              className="mb-8 font-serif text-[32px] font-semibold text-titulo md:text-[40px]"
            >
              Outras orações
            </h2>
            <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
              {outras.map((o, i) => (
                <li key={o.id} {...REVELAR} style={atraso(i + 1)}>
                  <CardOracao oracao={o} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
