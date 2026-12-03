import type { Metadata } from "next";
import { Eyebrow } from "@/components/home/Secao";
import { AcordeaoPergunta } from "@/components/perguntas/AcordeaoPergunta";
import { Busca } from "@/components/ui/Busca";
import { Container } from "@/components/ui/Container";
import { JsonLd } from "@/components/ui/JsonLd";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { GRUPO_BUSCA, itemBusca } from "@/lib/busca";
import { perguntasPublicadas } from "@/lib/dados/perguntas";
import { jsonLdFaq } from "@/lib/json-ld";
import {
  CATEGORIAS_PERGUNTA,
  markdownParaTexto,
  SECAO_PERGUNTA,
} from "@/lib/perguntas-regras";
import { atraso, REVELAR } from "@/lib/revelar";
import { OG_PADRAO } from "@/lib/site";

const DESCRICAO =
  "Respostas curtas, fiéis ao Catecismo, à Sagrada Escritura e a Santo Tomás de Aquino.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Perguntas sobre os anjos",
    description: `Perguntas frequentes sobre os Santos Anjos e o anjo da guarda. ${DESCRICAO}`,
    alternates: { canonical: "/perguntas" },
    openGraph: {
      images: OG_PADRAO,
      title: "Perguntas sobre os anjos",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/perguntas",
    },
  };
}

export default async function PerguntasPage() {
  const perguntas = await perguntasPublicadas();
  const secoes = CATEGORIAS_PERGUNTA.map((c) => ({
    id: c,
    titulo: SECAO_PERGUNTA[c],
    perguntas: perguntas.filter((p) => p.categoria === c),
  })).filter((s) => s.perguntas.length > 0);

  return (
    <div data-busca-raiz className="pb-16 pt-12 md:pb-24 md:pt-20">
      <RevelarAoRolar />
      {perguntas.length > 0 && (
        <JsonLd
          dados={jsonLdFaq(
            perguntas.map((p) => ({
              pergunta: p.pergunta,
              resposta: markdownParaTexto(p.resposta_md),
            })),
          )}
        />
      )}
      <Container>
        <header className="mx-auto max-w-[760px]">
          <div className="anim-entrada">
            <Eyebrow>Perguntas</Eyebrow>
          </div>
          <h1 className="anim-entrada [--i:1] mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
            Perguntas sobre os anjos
          </h1>
          <p className="anim-entrada [--i:2] mt-4 text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
            {DESCRICAO}
          </p>
        </header>

        {perguntas.length === 0 ? (
          <p className="mx-auto mt-12 max-w-[760px] text-texto-suave">
            Nenhuma pergunta publicada ainda.
          </p>
        ) : (
          <div className="mx-auto max-w-[760px]">
            <Busca
              rotulo="Buscar perguntas"
              placeholder="Buscar por palavra (ex.: asas, nome)"
              singular="pergunta"
              plural="perguntas"
              className="anim-entrada [--i:3] mt-8"
            />

            {secoes.map((s) => (
              <section
                key={s.id}
                {...GRUPO_BUSCA}
                aria-labelledby={`categoria-${s.id}`}
                className="mt-12 md:mt-16"
              >
                <h2
                  {...REVELAR}
                  id={`categoria-${s.id}`}
                  className="font-serif text-[28px] font-semibold text-titulo md:text-[34px]"
                >
                  {s.titulo}
                </h2>
                <ul className="mt-2 border-t border-borda">
                  {s.perguntas.map((p, i) => (
                    <li
                      key={p.id}
                      {...REVELAR}
                      {...itemBusca(
                        p.pergunta,
                        markdownParaTexto(p.resposta_md),
                      )}
                      style={atraso(i + 1)}
                    >
                      <AcordeaoPergunta pergunta={p} />
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Container>
    </div>
  );
}
