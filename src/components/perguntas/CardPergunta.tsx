import Link from "@/components/ui/Link";
import type { Pergunta } from "@/lib/dados/perguntas";
import { descricaoResposta, SECAO_PERGUNTA } from "@/lib/perguntas-regras";

/**
 * Cartão de pergunta ("Outras perguntas" e home): a pergunta, o começo da
 * resposta e a categoria. O cartão inteiro leva à página da pergunta.
 */
export function CardPergunta({
  pergunta: p,
  nivel = "h3",
}: {
  pergunta: Pergunta;
  nivel?: "h2" | "h3";
}) {
  const Titulo = nivel;
  return (
    <Link
      href={`/perguntas/${p.slug}`}
      className="group flex h-full flex-col rounded-xl border border-borda bg-superficie p-5 transition duration-200 hover:border-destaque hover:shadow-[0_14px_28px_-20px] hover:shadow-noite-escuro/40 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none md:p-6"
    >
      <Titulo className="font-serif text-[22px] font-semibold leading-tight text-titulo transition-colors group-hover:text-destaque md:text-[24px]">
        {p.pergunta}
      </Titulo>
      <p className="mt-2 line-clamp-3 text-[15px] leading-relaxed text-texto-suave">
        {descricaoResposta(p.resposta_md, 140)}
      </p>
      <span className="mt-auto flex items-center justify-between gap-3 pt-4 text-xs font-semibold uppercase tracking-[1.5px] text-destaque">
        {SECAO_PERGUNTA[p.categoria]}
        <span
          aria-hidden="true"
          className="text-base transition-transform duration-200 motion-safe:group-hover:translate-x-1"
        >
          →
        </span>
      </span>
    </Link>
  );
}
