import type { Metadata } from "next";
import { Eyebrow } from "@/components/home/Secao";
import { Container } from "@/components/ui/Container";
import { RevelarAoRolar } from "@/components/ui/RevelarAoRolar";
import { proximasFestas } from "@/lib/dados/festas";
import { dataPorExtenso } from "@/lib/dados/tempo";
import { atraso, REVELAR } from "@/lib/revelar";

const DESCRICAO =
  "As festas litúrgicas dos Santos Anjos ao longo do ano, a partir de hoje, com quantos dias faltam para cada uma.";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Calendário litúrgico: festas dos anjos",
    description: DESCRICAO,
    alternates: { canonical: "/calendario" },
    openGraph: {
      title: "Festas dos anjos",
      description: DESCRICAO,
      type: "website",
      locale: "pt_BR",
      siteName: "AngeleDei",
      url: "/calendario",
    },
  };
}

function quantoFalta(dias: number): string {
  if (dias === 0) return "É hoje";
  if (dias === 1) return "Amanhã";
  return `Faltam ${dias.toLocaleString("pt-BR")} dias`;
}

export default async function CalendarioPage() {
  const festas = await proximasFestas();

  return (
    <div className="pb-16 pt-12 md:pb-24 md:pt-20">
      <RevelarAoRolar />
      <Container>
        <header className="max-w-[720px]">
          <div className="anim-entrada">
            <Eyebrow>Calendário litúrgico</Eyebrow>
          </div>
          <h1 className="anim-entrada [--i:1] mt-2 font-serif text-[40px] font-semibold leading-[1.06] text-titulo md:text-[56px]">
            Festas dos anjos
          </h1>
          <p className="anim-entrada [--i:2] mt-4 text-[17px] leading-relaxed text-texto-suave md:text-[19px]">
            {DESCRICAO}
          </p>
        </header>

        {festas.length === 0 ? (
          <p className="mt-12 text-texto-suave">
            Nenhuma festa cadastrada ainda.
          </p>
        ) : (
          <ol className="mt-10 flex max-w-[860px] flex-col gap-4 md:mt-14">
            {festas.map((f, i) => (
              <li
                key={f.id}
                {...REVELAR}
                style={atraso(i + 1)}
                className={`flex flex-col gap-3 rounded-[14px] border bg-superficie p-6 sm:flex-row sm:items-start sm:gap-8 md:p-7 ${
                  f.proxima ? "border-destaque" : "border-borda"
                }`}
              >
                <div className="sm:w-[190px] sm:shrink-0">
                  <p className="font-serif text-[26px] font-semibold leading-tight text-destaque md:text-[28px]">
                    {dataPorExtenso(f.dia, f.mes)}
                  </p>
                  <p className="mt-1 text-sm font-medium text-texto-suave tabular-nums">
                    {quantoFalta(f.diasFaltando)}
                  </p>
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1.5">
                    <h2 className="font-serif text-[22px] font-semibold leading-snug text-titulo md:text-[24px]">
                      {f.titulo}
                    </h2>
                    {f.proxima && (
                      <span className="rounded-full border border-destaque px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-[1px] text-destaque">
                        Próxima
                      </span>
                    )}
                  </div>
                  {f.descricao && (
                    <p className="whitespace-pre-line text-[15px] leading-relaxed text-texto-suave">
                      {f.descricao}
                    </p>
                  )}
                </div>
              </li>
            ))}
          </ol>
        )}
      </Container>
    </div>
  );
}
