import { LinkSeta } from "@/components/home/Secao";
import { Markdown } from "@/components/ui/Markdown";
import type { Pergunta } from "@/lib/dados/perguntas";

/**
 * Pergunta em acordeão nativo (<details>/<summary>): abre com teclado e
 * leitor de tela sem JavaScript. Ao abrir, a resposta e o link da página.
 */
export function AcordeaoPergunta({ pergunta: p }: { pergunta: Pergunta }) {
  // Sem h3 no summary: ele tem papel de botão e anularia o título.
  return (
    <details className="group border-b border-borda">
      <summary className="flex min-h-11 cursor-pointer list-none items-center justify-between gap-4 py-5 text-titulo transition-colors hover:text-destaque [&::-webkit-details-marker]:hidden">
        <span className="font-serif text-[21px] font-semibold leading-snug md:text-[24px]">
          {p.pergunta}
        </span>
        <svg
          aria-hidden="true"
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.8"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="shrink-0 text-destaque transition-transform duration-200 group-open:rotate-180 motion-reduce:transition-none"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </summary>
      <div className="pb-6">
        <Markdown compacto>{p.resposta_md}</Markdown>
        <LinkSeta href={`/perguntas/${p.slug}`} className="mt-2">
          Abrir esta resposta
          <span className="sr-only">: {p.pergunta}</span>
        </LinkSeta>
      </div>
    </details>
  );
}
