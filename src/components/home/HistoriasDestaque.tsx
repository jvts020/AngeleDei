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
          <div>
            <Eyebrow>Histórias</Eyebrow>
            <TituloSecao id="historias-titulo">
              Os santos e seus anjos
              <span className="hidden md:inline"> da guarda</span>
            </TituloSecao>
          </div>
          <LinkSeta href="/historias">Ver todas</LinkSeta>
        </div>

        <ul className="-mx-5 flex snap-x snap-mandatory scroll-px-5 gap-3.5 overflow-x-auto px-5 pb-2 md:mx-0 md:grid md:grid-cols-[repeat(auto-fit,minmax(260px,1fr))] md:gap-7 md:overflow-visible md:px-0 md:pb-0">
          {historias.map((h) => {
            const imagem = imagemDoCard(h);
            return (
              <li
                key={h.id}
                className="w-[220px] shrink-0 snap-start md:w-auto"
              >
                <Link
                  href={`/historias/${h.slug}`}
                  className="group flex flex-col gap-2 md:gap-3.5"
                >
                  <div className="overflow-hidden rounded-xl">
                    {imagem ? (
                      // Capa da história → retrato do santo. Enquadramento no topo:
                      // nessas pinturas os rostos ficam na parte de cima.
                      <Imagem
                        imagem={imagem}
                        posicao="topo"
                        sizes={SIZES_CARD}
                        className="aspect-[3/4] bg-superficie-alt transition-transform duration-500 ease-out motion-safe:group-hover:scale-[1.03]"
                      />
                    ) : (
                      // Sem imagem: bloco mais baixo (4:3) para não ocupar espaço à toa.
                      <div className="flex aspect-[4/3] items-center justify-center bg-superficie-alt text-dourado">
                        <Cruz className="h-10 w-10" />
                      </div>
                    )}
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
