import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cruz } from "@/components/home/Secao";
import { BarraLeitura } from "@/components/historias/BarraLeitura";
import { CardHistoria } from "@/components/historias/CardHistoria";
import { Compartilhar } from "@/components/historias/Compartilhar";
import { Container } from "@/components/ui/Container";
import { Imagem } from "@/components/ui/Imagem";
import { Markdown } from "@/components/ui/Markdown";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import {
  historiaPorSlug,
  outrasHistorias,
  slugsPublicados,
  type HistoriaCompleta,
} from "@/lib/dados/historias";
import { urlImagem } from "@/lib/dados/imagens";
import { atraso, REVELAR } from "@/lib/revelar";

// Pré-gera as histórias publicadas; novas são geradas no primeiro acesso.
export async function generateStaticParams() {
  const slugs = await slugsPublicados();
  // cacheComponents exige ao menos um parâmetro; "_" cai no notFound().
  return (slugs.length ? slugs : ["_"]).map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/historias/[slug]">): Promise<Metadata> {
  const historia = await historiaPorSlug((await params).slug);
  if (!historia) return { title: "História não encontrada" };

  const imagem = historia.capa ?? historia.santo?.retrato ?? null;
  const titulo = historia.santo
    ? `${historia.titulo} · ${historia.santo.nome}`
    : historia.titulo;
  const descricao =
    historia.resumo ??
    `${historia.titulo}: história dos santos e seus anjos da guarda.`;

  return {
    title: titulo,
    description: descricao,
    alternates: { canonical: `/historias/${historia.slug}` },
    openGraph: {
      url: `/historias/${historia.slug}`,
      title: historia.titulo,
      description: descricao,
      type: "article",
      locale: "pt_BR",
      siteName: "AngeleDei",
      publishedTime: historia.publicado_em ?? undefined,
      modifiedTime: historia.atualizado_em,
      tags: historia.tags.map((t) => t.nome),
      images: imagem
        ? [
            {
              url: urlImagem(imagem.storage_path),
              alt: imagem.alt,
              ...(imagem.largura && imagem.altura
                ? { width: imagem.largura, height: imagem.altura }
                : {}),
            },
          ]
        : undefined,
    },
  };
}

/** "1887, Pietrelcina" + "1968, San Giovanni Rotondo" → "1887–1968". */
function anosDeVida(santo: HistoriaCompleta["santo"]): string | null {
  const primeiro = santo?.nascimento?.match(/\d{3,4}/)?.[0];
  const ultimo = santo?.morte?.match(/\d{3,4}(?!.*\d{3,4})/)?.[0];
  return primeiro && ultimo ? `${primeiro}–${ultimo}` : null;
}

/** Fontes: uma por linha; URLs viram links. */
function Fontes({ texto }: { texto: string }) {
  const linhas = texto
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);
  return (
    <section
      aria-labelledby="fontes"
      className="mt-12 border-t border-borda pt-6 font-sans text-sm leading-relaxed text-texto-suave"
    >
      <h2 id="fontes" className="mb-2 font-semibold text-texto">
        Fontes
      </h2>
      <ul className="flex flex-col gap-1.5">
        {linhas.map((linha, i) => (
          <li key={i} className="break-words">
            {linha.split(/(https?:\/\/\S+)/g).map((parte, j) =>
              /^https?:\/\//.test(parte) ? (
                <a
                  key={j}
                  href={parte}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-destaque underline underline-offset-2"
                >
                  {parte}
                </a>
              ) : (
                parte
              ),
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

export default async function HistoriaPage({
  params,
}: PageProps<"/historias/[slug]">) {
  const { slug } = await params;
  const historia = await historiaPorSlug(slug);
  if (!historia) notFound();
  // Outras histórias: prioriza as que têm tags em comum.
  const outras = await outrasHistorias(
    historia.id,
    historia.tags.map((t) => t.slug),
    3,
  );

  const imagem = historia.capa ?? historia.santo?.retrato ?? null;
  const temTexto = historia.corpo_md.trim().length > 0;
  const anos = anosDeVida(historia.santo);
  const dadosSanto = historia.santo
    ? (
        [
          ["Nascimento", historia.santo.nascimento],
          ["Morte", historia.santo.morte],
          ["Canonização", historia.santo.canonizacao],
          ["Festa", historia.santo.festa],
        ] as const
      ).filter(([, valor]) => valor)
    : [];

  // Dados estruturados (schema.org) para buscadores.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: historia.titulo,
    description: historia.resumo ?? undefined,
    datePublished: historia.publicado_em ?? undefined,
    dateModified: historia.atualizado_em,
    inLanguage: "pt-BR",
    image: imagem ? urlImagem(imagem.storage_path) : undefined,
    about: historia.santo
      ? { "@type": "Person", name: historia.santo.nome }
      : undefined,
    publisher: { "@type": "Organization", name: "AngeleDei" },
  };

  return (
    <>
      <RevelarAoRolar />
      <BarraLeitura alvoId="leitura" />
      <script
        type="application/ld+json"
        // "<" escapado para o JSON não fechar a tag <script>.
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />

      <article className="py-10 md:pb-24 md:pt-14">
        <Container>
          <nav
            aria-label="Trilha"
            className="mb-8 text-sm text-texto-suave md:mb-10"
          >
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/" className="hover:text-destaque">
                  Início
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/historias" className="hover:text-destaque">
                  Histórias
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-texto">
                {historia.titulo}
              </li>
            </ol>
          </nav>

          {/* Topo: imagem em arco + título */}
          <header className="mb-14 flex flex-col gap-8 md:mb-[72px] md:flex-row md:flex-wrap md:items-center md:gap-14">
            <div className="anim-entrada w-full max-w-[440px] md:flex-[1_1_340px]">
              {imagem ? (
                <Imagem
                  imagem={imagem}
                  arco
                  prioritaria
                  posicao="topo"
                  sizes="(min-width: 768px) 440px, 100vw"
                  className="carregando-brilho aspect-[4/5]"
                />
              ) : (
                <div className="flex aspect-[4/5] items-center justify-center rounded-[180px_180px_12px_12px] bg-superficie-alt text-dourado md:rounded-[220px_220px_12px_12px]">
                  <Cruz className="h-14 w-14" />
                </div>
              )}
            </div>
            <div className="flex flex-col gap-5 md:flex-[1_1_520px]">
              {historia.santo && (
                <p className="anim-entrada [--i:1] text-xs font-semibold uppercase tracking-[3px] text-destaque md:text-[13px]">
                  {historia.santo.nome}
                  {anos && ` · ${anos}`}
                </p>
              )}
              <h1 className="anim-entrada [--i:2] font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[64px] md:leading-[1.04]">
                {historia.titulo}
              </h1>
              {historia.resumo && (
                <p className="anim-entrada [--i:3] text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
                  {historia.resumo}
                </p>
              )}
              <ul className="anim-entrada [--i:4] flex flex-wrap gap-2.5 text-[13px] text-texto">
                {historia.tags.map((t) => (
                  <li
                    key={t.slug}
                    className="rounded-full bg-superficie-alt px-3.5 py-2"
                  >
                    {t.nome}
                  </li>
                ))}
                {/* Só com texto: corpo vazio não tem tempo de leitura. */}
                {temTexto && historia.tempo_leitura && (
                  <li className="rounded-full bg-superficie-alt px-3.5 py-2">
                    {historia.tempo_leitura} min de leitura
                  </li>
                )}
              </ul>
            </div>
          </header>

          {/* Texto + lateral */}
          <div className="flex flex-col gap-12 lg:flex-row lg:items-start lg:gap-16">
            <div
              id="leitura"
              className="min-w-0 max-w-[720px] lg:flex-[999_1_560px]"
            >
              {temTexto ? (
                <Markdown>{historia.corpo_md}</Markdown>
              ) : (
                <p className="py-10 text-center font-serif text-xl italic text-texto-suave">
                  O texto desta história está sendo preparado.
                </p>
              )}
              {historia.fontes && <Fontes texto={historia.fontes} />}
            </div>

            <aside className="flex flex-col gap-6 lg:sticky lg:top-24 lg:flex-[1_1_280px]">
              {dadosSanto.length > 0 && (
                <section
                  {...REVELAR}
                  aria-labelledby="sobre-santo"
                  className="rounded-[14px] border border-borda bg-superficie p-7 text-[15px]"
                >
                  <h2
                    id="sobre-santo"
                    className="font-serif text-2xl font-semibold text-titulo"
                  >
                    Sobre o santo
                  </h2>
                  <dl className="mt-3">
                    {dadosSanto.map(([rotulo, valor]) => (
                      <div
                        key={rotulo}
                        className="flex justify-between gap-3 border-t border-borda py-3 last:pb-0"
                      >
                        <dt className="text-texto-suave">{rotulo}</dt>
                        <dd className="text-right text-texto">{valor}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )}

              <section
                {...REVELAR}
                style={atraso(1)}
                aria-labelledby="aprofunde"
                className="rounded-[14px] border border-borda bg-superficie p-7"
              >
                <h2
                  id="aprofunde"
                  className="font-serif text-2xl font-semibold text-titulo"
                >
                  Aprofunde
                </h2>
                <ul className="mt-2 text-[15px]">
                  <li>
                    <Link
                      href="/catequese/o-anjo-da-guarda"
                      className="flex min-h-11 items-center gap-2 text-titulo hover:text-destaque"
                    >
                      <span aria-hidden="true">→</span> O anjo da guarda
                      (catequese)
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/oracoes#santo-anjo-do-senhor"
                      className="flex min-h-11 items-center gap-2 text-titulo hover:text-destaque"
                    >
                      <span aria-hidden="true">→</span> Oração ao Santo Anjo
                    </Link>
                  </li>
                </ul>
              </section>

              <div {...REVELAR} style={atraso(2)}>
                <Compartilhar titulo={historia.titulo} />
              </div>
            </aside>
          </div>
        </Container>
      </article>

      {outras.length > 0 && (
        <section
          aria-labelledby="outras-historias"
          className="bg-superficie-alt py-[72px]"
        >
          <Container>
            <h2
              {...REVELAR}
              id="outras-historias"
              className="mb-8 font-serif text-[32px] font-semibold text-titulo md:text-[40px]"
            >
              Outras histórias
            </h2>
            {/* Carrossel com scroll-snap no celular; 3 colunas no desktop. */}
            <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-4 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-3 md:gap-7 md:overflow-visible md:px-0 md:pb-0">
              {outras.map((h, i) => (
                <li
                  key={h.id}
                  {...REVELAR}
                  style={atraso(i + 1)}
                  className="w-[260px] shrink-0 snap-start md:w-auto"
                >
                  <CardHistoria
                    historia={h}
                    compacto
                    sizes="(min-width: 1240px) 370px, (min-width: 768px) 30vw, 260px"
                  />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
