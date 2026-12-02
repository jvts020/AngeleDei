import { atraso, REVELAR, REVELAR_LINHA } from "@/lib/revelar";
import Link from "@/components/ui/Link";
import { Container } from "@/components/ui/Container";
import { Ornamento } from "@/components/ui/Ornamento";
import { textoParaCopiar } from "@/lib/oracao-texto";
import type { Oracao } from "@/lib/dados/oracoes";
import { TextoOracao } from "@/components/oracoes/TextoOracao";
import { CopiarOracao } from "./CopiarOracao";

// Seção "Oração do dia" em estilo de missal: faixa de largura total,
// conteúdo centralizado e ornamento de fio dourado com cruz.
export function OracaoDoDia({ oracao }: { oracao: Oracao }) {
  return (
    <section
      aria-labelledby="oracao-do-dia"
      className="border-y border-borda bg-superficie-alt py-16 md:py-24"
    >
      <Container>
        <div className="mx-auto max-w-[680px] text-center">
          <div {...REVELAR}>
            <Ornamento fio={{ ...REVELAR_LINHA, style: atraso(2) }} />
          </div>

          <p
            {...REVELAR}
            style={atraso(1)}
            className="mt-6 text-xs font-semibold uppercase tracking-[3px] text-destaque"
          >
            Oração do dia
          </p>
          <h2
            {...REVELAR}
            style={atraso(2)}
            id="oracao-do-dia"
            className="mt-3 font-serif text-[26px] font-semibold leading-tight text-titulo md:text-[32px]"
          >
            {oracao.titulo}
          </h2>

          <p
            {...REVELAR}
            style={atraso(3)}
            className="mt-6 whitespace-pre-line font-serif text-[19px] leading-relaxed text-texto md:text-[22px]"
          >
            <TextoOracao texto={oracao.texto} />
          </p>

          {oracao.origem && (
            <p
              {...REVELAR}
              style={atraso(4)}
              className="mt-4 font-serif text-[15px] italic text-texto-suave"
            >
              — {oracao.origem}
            </p>
          )}

          <div
            {...REVELAR}
            style={atraso(5)}
            className="mt-8 flex flex-wrap items-center justify-center gap-1 md:gap-2"
          >
            <CopiarOracao texto={textoParaCopiar(oracao)} />
            <Link
              href={`/oracoes/${oracao.slug}`}
              className="inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm md:px-4 font-medium text-texto-suave transition duration-200 hover:bg-titulo/5 hover:text-destaque"
            >
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M4 5.5A1.5 1.5 0 0 1 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5A1.5 1.5 0 0 0 18.5 4H13v16h5.5a1.5 1.5 0 0 0 1.5-1.5z" />
              </svg>
              Abrir oração
            </Link>
            <Link
              href="/oracoes"
              className="group inline-flex min-h-11 items-center gap-2 rounded-full px-3 text-sm md:px-4 font-medium text-texto-suave transition duration-200 hover:bg-titulo/5 hover:text-destaque"
            >
              Ver todas as orações
              <svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.6"
                strokeLinecap="round"
                strokeLinejoin="round"
                className="transition-transform duration-200 motion-safe:group-hover:translate-x-0.5"
              >
                <path d="M5 12h14M13 6l6 6-6 6" />
              </svg>
            </Link>
          </div>
        </div>
      </Container>
    </section>
  );
}
