import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListaHistorias } from "@/components/historias/ListaHistorias";
import { historiasPublicadas, tagsComHistorias } from "@/lib/dados/historias";

// Pré-gera um tema por tag com histórias publicadas.
export async function generateStaticParams() {
  const tags = await tagsComHistorias();
  // cacheComponents exige ao menos um parâmetro; "_" cai no notFound().
  return (tags.length ? tags.map((t) => t.slug) : ["_"]).map((tag) => ({
    tag,
  }));
}

async function tagDoParametro(slug: string) {
  const tags = await tagsComHistorias();
  return { tags, tag: tags.find((t) => t.slug === slug) ?? null };
}

export async function generateMetadata({
  params,
}: PageProps<"/historias/tema/[tag]">): Promise<Metadata> {
  const { tag } = await tagDoParametro((await params).tag);
  if (!tag) return { title: "Tema não encontrado" };
  const descricao = `Histórias dos santos e seus anjos da guarda sobre ${tag.nome}.`;
  return {
    title: `Histórias: ${tag.nome}`,
    description: descricao,
    alternates: { canonical: `/historias/tema/${tag.slug}` },
    openGraph: {
      images: OG_PADRAO,
      title: `Histórias: ${tag.nome}`,
      description: descricao,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: `/historias/tema/${tag.slug}`,
    },
  };
}

export default async function TemaPage({
  params,
}: PageProps<"/historias/tema/[tag]">) {
  const { tags, tag } = await tagDoParametro((await params).tag);
  if (!tag) notFound();
  const historias = await historiasPublicadas(tag.slug);
  return <ListaHistorias historias={historias} tags={tags} tagAtiva={tag} />;
}
