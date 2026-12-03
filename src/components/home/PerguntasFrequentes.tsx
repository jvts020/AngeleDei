import Link from "@/components/ui/Link";
import { Container } from "@/components/ui/Container";
import type { Pergunta } from "@/lib/dados/perguntas";
import { atraso, REVELAR } from "@/lib/revelar";
import { Eyebrow, LinkSeta, TituloSecao } from "./Secao";

/** Perguntas da home: as de ordem 1, 2, 6 e 7 (as demais completam). */
const ORDENS = [1, 2, 6, 7];

export function escolherPerguntas(perguntas: Pergunta[]): Pergunta[] {
  const escolhidas = ORDENS.map((o) =>
    perguntas.find((p) => p.ordem === o),
  ).filter((p): p is Pergunta => !!p);
  for (const p of perguntas) {
    if (escolhidas.length >= ORDENS.length) break;
    if (!escolhidas.includes(p)) escolhidas.push(p);
  }
  return escolhidas;
}

// Bloco compacto: lista de perguntas (cada uma leva à página) + "Ver todas".
export function PerguntasFrequentes({ perguntas }: { perguntas: Pergunta[] }) {
  return (
    <section aria-labelledby="perguntas-titulo">
      <Container>
        <div
          {...REVELAR}
          className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2"
        >
          <div>
            <Eyebrow>Perguntas</Eyebrow>
            <TituloSecao id="perguntas-titulo">
              Perguntas frequentes
            </TituloSecao>
          </div>
          <LinkSeta href="/perguntas" className="hidden md:inline-flex">
            Ver todas
          </LinkSeta>
        </div>

        <ul className="mt-6 grid border-t border-borda md:mt-10 md:grid-cols-2 md:gap-x-10">
          {perguntas.map((p, i) => (
            <li
              key={p.id}
              {...REVELAR}
              style={atraso(i + 1)}
              className="border-b border-borda"
            >
              <Link
                href={`/perguntas/${p.slug}`}
                className="group flex min-h-11 items-center justify-between gap-4 py-5 text-titulo transition-colors hover:text-destaque"
              >
                <span className="font-serif text-[21px] font-semibold leading-snug md:text-[23px]">
                  {p.pergunta}
                </span>
                <span
                  aria-hidden="true"
                  className="shrink-0 text-destaque transition-transform duration-200 motion-safe:group-hover:translate-x-1"
                >
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <LinkSeta href="/perguntas" className="mt-4 md:hidden">
          Ver todas
        </LinkSeta>
      </Container>
    </section>
  );
}
