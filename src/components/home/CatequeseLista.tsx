import { atraso, REVELAR } from "@/lib/revelar";
import Link from "next/link";
import { Container } from "@/components/ui/Container";
import type { CatequeseResumo } from "@/lib/dados/catequeses";
import { Eyebrow, LinkSeta, TituloSecao } from "./Secao";

const VISIVEIS_NO_CELULAR = 3;

// Lições numeradas 01–06. No celular mostra só as 3 primeiras + link.
export function CatequeseLista({ licoes }: { licoes: CatequeseResumo[] }) {
  const sobram = licoes.length > VISIVEIS_NO_CELULAR;

  return (
    <section aria-labelledby="catequese-titulo">
      <Container>
        <div {...REVELAR}>
          <Eyebrow>Catequese</Eyebrow>
          <TituloSecao id="catequese-titulo">Conhecer para amar</TituloSecao>
        </div>

        <ul className="mt-6 grid gap-3 md:mt-10 md:grid-cols-2 md:gap-5 lg:grid-cols-3">
          {licoes.map((l, i) => (
            <li
              key={l.id}
              {...REVELAR}
              style={atraso(i + 1)}
              className={i >= VISIVEIS_NO_CELULAR ? "hidden md:block" : ""}
            >
              <Link
                href={`/catequese/${l.slug}`}
                className="group flex h-full items-center gap-3.5 rounded-xl border border-borda bg-superficie px-[18px] py-4 transition duration-200 hover:border-destaque motion-safe:hover:-translate-y-0.5 md:items-start md:gap-5 md:px-7 md:py-[26px]"
              >
                <span className="min-w-10 font-serif text-[26px] leading-none text-destaque md:text-4xl">
                  {String(l.ordem).padStart(2, "0")}
                </span>
                <span className="flex flex-col gap-1.5">
                  <strong className="text-[15px] font-semibold text-titulo transition-colors group-hover:text-destaque md:text-[17px]">
                    {l.titulo}
                  </strong>
                  {l.resumo && (
                    <span className="hidden text-sm leading-normal text-texto-suave md:block">
                      {l.resumo}
                    </span>
                  )}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        {sobram && (
          <LinkSeta href="/catequese" className="mt-4 md:hidden">
            Ver as {licoes.length} lições
          </LinkSeta>
        )}
      </Container>
    </section>
  );
}
