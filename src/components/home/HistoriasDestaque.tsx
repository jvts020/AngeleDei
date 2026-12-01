import { atraso, REVELAR } from "@/lib/revelar";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import { Imagem } from "@/components/ui/Imagem";
import { imagemDoCard, type HistoriaResumo } from "@/lib/dados/historias";
import { Cruz, Eyebrow, LinkSeta, TituloSecao } from "./Secao";

// Largura real do card em cada faixa: carrossel de 220px no celular; grid
// auto-fit (mín. 260px, gap 28px) com 2 colunas a partir de 768px, 3 a partir
// de 1024px e 4 no container de 1240px (~275px cada).
const SIZES_CARD =
  "(min-width: 1240px) 275px, (min-width: 1024px) 30vw, (min-width: 768px) 45vw, 220px";

// Histórias em destaque: carrossel com scroll-snap no celular,
// grid auto-fit (mín. 260px) no desktop.
export function HistoriasDestaque({
  historias,
}: {
  historias: HistoriaResumo[];
}) {
  return (
    <section aria-labelledby="historias-titulo">
      <Container>
        <div className="mb-6 flex flex-wrap items-end justify-between gap-x-4 gap-y-2 md:mb-10">
          <div {...REVELAR}>
            <Eyebrow>Histórias</Eyebrow>
            <TituloSecao id="historias-titulo">
              Os santos e seus anjos
              <span className="hidden md:inline"> da guarda</span>
            </TituloSecao>
          </div>
          <LinkSeta href="/historias">Ver todas</LinkSeta>
        </div>

        <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-[repeat(auto-fit,minmax(260px,1fr))] md:gap-7 md:overflow-visible md:px-0 md:pb-0">
          {historias.map((h, i) => {
            const imagem = imagemDoCard(h);
            return (
              <li
                key={h.id}
                {...REVELAR}
                style={atraso(i + 1)}
                className="w-[220px] shrink-0 snap-start md:w-auto"
              >
                {/* O card inteiro (imagem, nome e título) leva à história. */}
                <Link
                  href={`/historias/${h.slug}`}
                  className="group flex flex-col gap-2 rounded-xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-destaque md:gap-3.5"
                >
                  {/* Hover/foco: a imagem sobe 4px, ganha sombra e zoom; a faixa
                      "Ler história" aparece na base. Só transform e opacity. */}
                  <div className="relative overflow-hidden rounded-xl transition duration-300 ease-out group-hover:shadow-[0_18px_36px_-14px] group-hover:shadow-noite-escuro/50 group-focus-visible:shadow-[0_18px_36px_-14px] group-focus-visible:shadow-noite-escuro/50 motion-safe:group-hover:-translate-y-1 motion-safe:group-focus-visible:-translate-y-1">
                    {imagem ? (
                      // Capa da história → retrato do santo. Enquadramento no topo:
                      // nessas pinturas os rostos ficam na parte de cima.
                      <Imagem
                        imagem={imagem}
                        posicao="topo"
                        sizes={SIZES_CARD}
                        className="carregando-brilho aspect-[3/4] transition-transform duration-700 ease-out motion-safe:group-hover:scale-[1.06] motion-safe:group-focus-visible:scale-[1.06]"
                      />
                    ) : (
                      // Sem imagem: bloco mais baixo (4:3) para não ocupar espaço à toa.
                      <div className="flex aspect-[4/3] items-center justify-center bg-superficie-alt text-dourado">
                        <Cruz className="h-10 w-10 transition-transform duration-500 ease-out motion-safe:group-hover:scale-110 motion-safe:group-focus-visible:scale-110" />
                      </div>
                    )}
                    <span
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 flex items-end bg-linear-to-t from-noite-escuro/75 via-noite-escuro/25 to-transparent px-4 pb-4 pt-16 opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
                    >
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-rodape-titulo px-3.5 py-1.5 text-sm font-semibold text-noite transition-transform duration-300 ease-out motion-safe:translate-y-2 motion-safe:group-hover:translate-y-0 motion-safe:group-focus-visible:translate-y-0">
                        Ler história
                        <svg
                          width="14"
                          height="14"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          className="transition-transform duration-300 motion-safe:group-hover:translate-x-0.5"
                        >
                          <path d="M5 12h14M13 6l6 6-6 6" />
                        </svg>
                      </span>
                    </span>
                  </div>
                  {h.santo && (
                    // Uma linha só (truncate) para alinhar os títulos entre os cards;
                    // o nome completo fica no title.
                    <span
                      title={h.santo.nome}
                      className="block truncate text-[11px] font-semibold uppercase tracking-[1.5px] text-destaque md:text-xs"
                    >
                      {h.santo.nome}
                    </span>
                  )}
                  <h3 className="font-serif text-[21px] font-semibold leading-[1.15] text-titulo transition-colors group-hover:text-destaque md:text-[26px]">
                    {h.titulo}
                  </h3>
                  {h.resumo && (
                    <p className="hidden text-[15px] leading-[1.55] text-texto-suave md:block">
                      {h.resumo}
                    </p>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </Container>
    </section>
  );
}
