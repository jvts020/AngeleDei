import Link from "@/components/ui/Link";
import type { CatequeseResumo } from "@/lib/dados/catequeses";

/** Número da lição no percurso público: posição 1, 2, 3… → "01", "02"… */
export function numeroLicao(posicao: number): string {
  return String(posicao).padStart(2, "0");
}

/**
 * Card numerado de lição (home e /catequese). O número é a posição no
 * percurso publicado, não o campo `ordem` (que pode ter lacunas).
 */
export function CardLicao({
  licao,
  posicao,
  resumoSempre = false,
  nivel: Titulo = "strong",
}: {
  licao: CatequeseResumo;
  posicao: number;
  /** Mostra o resumo também no celular. */
  resumoSempre?: boolean;
  nivel?: "strong" | "h2";
}) {
  return (
    <Link
      href={`/catequese/${licao.slug}`}
      className="group flex h-full items-center gap-3.5 rounded-xl border border-borda bg-superficie px-[18px] py-4 transition duration-200 hover:border-destaque motion-safe:hover:-translate-y-0.5 md:items-start md:gap-5 md:px-7 md:py-[26px]"
    >
      <span className="min-w-10 font-serif text-[26px] leading-none text-destaque md:text-4xl">
        {numeroLicao(posicao)}
      </span>
      <span className="flex flex-col gap-1.5">
        <Titulo className="text-[15px] font-semibold text-titulo transition-colors group-hover:text-destaque md:text-[17px]">
          {licao.titulo}
        </Titulo>
        {licao.resumo && (
          <span
            className={`text-sm leading-normal text-texto-suave ${resumoSempre ? "block" : "hidden md:block"}`}
          >
            {licao.resumo}
          </span>
        )}
      </span>
    </Link>
  );
}
