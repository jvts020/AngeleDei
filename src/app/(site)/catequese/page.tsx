import { OG_PADRAO } from "@/lib/site";
import type { Metadata } from "next";
import { CardLicao } from "@/components/catequese/CardLicao";
import { Eyebrow } from "@/components/home/Secao";
import { Container } from "@/components/ui/Container";
import { Busca } from "@/components/ui/Busca";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { itemBusca, OCULTAR_NA_BUSCA } from "@/lib/busca";
import { catequesesLista } from "@/lib/dados/catequeses";
import { atraso, REVELAR } from "@/lib/revelar";

const DESCRICAO =
  "Um percurso em lições sobre os Santos Anjos segundo a fé da Igreja: quem são, os nove coros, os arcanjos, o anjo da guarda e como viver na sua companhia.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Catequese sobre os anjos",
    description: DESCRICAO,
    alternates: { canonical: "/catequese" },
    openGraph: {
      images: OG_PADRAO,
      title: "Conhecer para amar · Catequese sobre os anjos",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/catequese",
    },
  };
}

export default async function CatequesePage() {
  const licoes = await catequesesLista();

  return (
    <div data-busca-raiz className="py-12 md:py-20">
      <RevelarAoRolar />
      <Container>
        <header className="max-w-[720px]">
          <div className="anim-entrada">
            <Eyebrow>Catequese</Eyebrow>
          </div>
          <h1 className="anim-entrada [--i:1] mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
            Conhecer para amar
          </h1>
          <p className="anim-entrada [--i:2] mt-4 text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
            {DESCRICAO} Em comunhão com o Catecismo da Igreja Católica
            (§328–336).
          </p>
        </header>

        {licoes.length > 1 && (
          <Busca
            rotulo="Buscar lições"
            placeholder="Buscar por tema ou palavra"
            singular="lição"
            plural="lições"
            className="anim-entrada [--i:3] mt-10"
          />
        )}

        <p
          {...OCULTAR_NA_BUSCA}
          role="status"
          className={`${licoes.length > 1 ? "mt-4" : "mt-10"} text-sm text-texto-suave`}
        >
          {licoes.length === 0
            ? "Nenhuma lição publicada ainda."
            : `${licoes.length} ${licoes.length === 1 ? "lição" : "lições"}`}
        </p>
        <ol className="mt-4 grid gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
          {licoes.map((l, i) => (
            <li
              key={l.id}
              {...REVELAR}
              {...itemBusca(l.titulo, l.resumo)}
              style={atraso(i + 1)}
            >
              <CardLicao licao={l} posicao={i + 1} resumoSempre nivel="h2" />
            </li>
          ))}
        </ol>
      </Container>
    </div>
  );
}
