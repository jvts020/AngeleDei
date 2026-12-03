import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LinkSeta } from "@/components/home/Secao";
import { Compartilhar } from "@/components/historias/Compartilhar";
import { CardPergunta } from "@/components/perguntas/CardPergunta";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import Link from "@/components/ui/Link";
import { Markdown } from "@/components/ui/Markdown";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { perguntaPorSlug, perguntasPublicadas } from "@/lib/dados/perguntas";
import { jsonLdPergunta } from "@/lib/json-ld";
import {
  descricaoResposta,
  markdownParaTexto,
  SECAO_PERGUNTA,
} from "@/lib/perguntas-regras";
import { atraso, REVELAR } from "@/lib/revelar";
import { OG_PADRAO } from "@/lib/site";

// Pré-gera as perguntas publicadas; novas são geradas no primeiro acesso.
// Rascunho não aparece em perguntasPublicadas, então cai no notFound().
export async function generateStaticParams() {
  const perguntas = await perguntasPublicadas();
  // cacheComponents exige ao menos um parâmetro; "_" cai no notFound().
  return (perguntas.length ? perguntas.map((p) => p.slug) : ["_"]).map(
    (slug) => ({ slug }),
  );
}

export async function generateMetadata({
  params,
}: PageProps<"/perguntas/[slug]">): Promise<Metadata> {
  const p = await perguntaPorSlug((await params).slug);
  if (!p) return { title: "Pergunta não encontrada" };

  const descricao = descricaoResposta(p.resposta_md);
  return {
    title: p.pergunta,
    description: descricao,
    alternates: { canonical: `/perguntas/${p.slug}` },
    openGraph: {
      images: OG_PADRAO,
      title: p.pergunta,
      description: descricao,
      type: "article",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: `/perguntas/${p.slug}`,
      modifiedTime: p.atualizado_em,
    },
  };
}

export default async function PerguntaPage({
  params,
}: PageProps<"/perguntas/[slug]">) {
  const { slug } = await params;
  const todas = await perguntasPublicadas();
  const p = todas.find((x) => x.slug === slug);
  if (!p) notFound();

  // Outras perguntas: 3 da mesma categoria (completa com as demais se faltar).
  const outras = todas
    .filter((x) => x.id !== p.id)
    .sort(
      (a, b) =>
        Number(b.categoria === p.categoria) -
        Number(a.categoria === p.categoria),
    )
    .slice(0, 3);

  return (
    <>
      <RevelarAoRolar />
      <JsonLd
        dados={jsonLdPergunta({
          caminho: `/perguntas/${p.slug}`,
          pergunta: p.pergunta,
          resposta: markdownParaTexto(p.resposta_md),
          criado: p.criado_em,
          trilha: [
            { nome: "Início", caminho: "/" },
            { nome: "Perguntas", caminho: "/perguntas" },
            { nome: p.pergunta, caminho: `/perguntas/${p.slug}` },
          ],
        })}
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
                <Link href="/perguntas" className="hover:text-destaque">
                  Perguntas
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li aria-current="page" className="text-texto">
                {p.pergunta}
              </li>
            </ol>
          </nav>

          <div className="mx-auto max-w-[720px]">
            <header>
              <p className="anim-entrada text-xs font-semibold uppercase tracking-[3px] text-destaque md:text-[13px]">
                Perguntas · {SECAO_PERGUNTA[p.categoria]}
              </p>
              <h1 className="anim-entrada [--i:1] mt-3 font-serif text-[36px] font-semibold leading-[1.08] text-titulo md:text-[52px]">
                {p.pergunta}
              </h1>
            </header>

            <div className="anim-entrada [--i:2] mt-8 md:mt-10">
              <Markdown>{p.resposta_md}</Markdown>
            </div>

            <div className="anim-entrada [--i:3] mt-10 flex flex-col gap-6 border-t border-borda pt-8">
              <Compartilhar titulo={p.pergunta} />
              <LinkSeta href="/perguntas" className="self-start">
                Ver todas as perguntas
              </LinkSeta>
            </div>
          </div>
        </Container>
      </article>

      {outras.length > 0 && (
        <section
          aria-labelledby="outras-perguntas"
          className="bg-superficie-alt py-16 md:py-[72px]"
        >
          <Container>
            <h2
              {...REVELAR}
              id="outras-perguntas"
              className="mb-8 font-serif text-[32px] font-semibold text-titulo md:text-[40px]"
            >
              Outras perguntas
            </h2>
            <ul className="grid gap-4 md:grid-cols-3 md:gap-5">
              {outras.map((o, i) => (
                <li key={o.id} {...REVELAR} style={atraso(i + 1)}>
                  <CardPergunta pergunta={o} />
                </li>
              ))}
            </ul>
          </Container>
        </section>
      )}
    </>
  );
}
