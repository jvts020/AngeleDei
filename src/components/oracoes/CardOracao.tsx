import Link from "@/components/ui/Link";
import type { Oracao } from "@/lib/dados/oracoes";
import { primeiraLinha } from "@/lib/oracoes-regras";

/**
 * Cartão compacto de oração (índice /oracoes e "Outras orações"): título,
 * prévia da primeira linha e origem. O cartão inteiro leva à página da oração.
 */
export function CardOracao({
  oracao: o,
  nivel = "h3",
  selo,
}: {
  oracao: Oracao;
  nivel?: "h2" | "h3";
  /** Selo discreto sob o título (ex.: "também em latim"). */
  selo?: string;
}) {
  const Titulo = nivel;
  return (
    <Link
      href={`/oracoes/${o.slug}`}
      className="group flex h-full flex-col rounded-xl border border-borda bg-superficie p-5 transition duration-200 hover:border-destaque hover:shadow-[0_14px_28px_-20px] hover:shadow-noite-escuro/40 motion-safe:hover:-translate-y-0.5 motion-reduce:transition-none md:p-6"
    >
      <Titulo className="font-serif text-[22px] font-semibold leading-tight text-titulo transition-colors group-hover:text-destaque md:text-[24px]">
        {o.titulo}
      </Titulo>
      {selo && (
        <span className="mt-2 self-start rounded-full border border-borda px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[1px] text-destaque">
          {selo}
        </span>
      )}
      <p className="mt-2 line-clamp-2 font-serif text-[17px] italic leading-snug text-texto md:text-[18px]">
        {primeiraLinha(o.texto)}
      </p>
      <p className="mt-auto flex items-center justify-between gap-3 pt-4 text-[13px] text-texto-suave">
        <span>{o.origem ?? ""}</span>
        <span
          aria-hidden="true"
          className="text-destaque transition-transform duration-200 motion-safe:group-hover:translate-x-1"
        >
          →
        </span>
      </p>
    </Link>
  );
}
