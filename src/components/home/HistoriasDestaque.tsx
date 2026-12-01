import { atraso, REVELAR } from "@/lib/revelar";
import { Container } from "@/components/ui/Container";
import { CardHistoria } from "@/components/historias/CardHistoria";
import type { HistoriaResumo } from "@/lib/dados/historias";
import { Eyebrow, LinkSeta, TituloSecao } from "./Secao";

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
          {historias.map((h, i) => (
            <li
              key={h.id}
              {...REVELAR}
              style={atraso(i + 1)}
              className="w-[220px] shrink-0 snap-start md:w-auto"
            >
              <CardHistoria historia={h} />
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
