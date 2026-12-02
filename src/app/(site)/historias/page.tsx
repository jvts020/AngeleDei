import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import { ListaHistorias } from "@/components/historias/ListaHistorias";
import { historiasPublicadas, tagsComHistorias } from "@/lib/dados/historias";

const DESCRICAO =
  "Relatos de santos que viveram em amizade com o seu anjo da guarda, contados com base em fontes e em comunhão com o Magistério.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Histórias dos santos e seus anjos da guarda",
    description: DESCRICAO,
    alternates: { canonical: "/historias" },
    openGraph: {
      images: OG_PADRAO,
      title: "Os santos e seus anjos da guarda",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/historias",
    },
  };
}

export default async function HistoriasPage() {
  const [historias, tags] = await Promise.all([
    historiasPublicadas(),
    tagsComHistorias(),
  ]);
  return <ListaHistorias historias={historias} tags={tags} />;
}
